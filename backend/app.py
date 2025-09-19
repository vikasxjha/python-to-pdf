from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
import os
import uuid
from datetime import datetime, timedelta
import asyncio
from pathlib import Path
import logging
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# PDF generation imports
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.colors import HexColor
from pygments import highlight
from pygments.lexers import PythonLexer
from pygments.formatters import HtmlFormatter
from bs4 import BeautifulSoup
import html

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(title="Python to PDF Converter API")

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create temp directory for PDFs
TEMP_DIR = Path("temp_pdfs")
TEMP_DIR.mkdir(exist_ok=True)

# Request/Response models
class CodeRequest(BaseModel):
    code: str
    font_size: Optional[int] = 10
    include_line_numbers: Optional[bool] = True
    page_size: Optional[str] = "A4"
    
class ConvertResponse(BaseModel):
    file_id: str
    filename: str
    message: str
    preview_url: Optional[str] = None

class PdfGenerator:
    """Handle PDF generation with syntax highlighting"""
    
    @staticmethod
    def get_syntax_highlighted_html(code: str, include_line_numbers: bool = True):
        """Convert Python code to syntax-highlighted HTML"""
        formatter = HtmlFormatter(
            style='monokai',
            linenos=include_line_numbers,
            cssclass='source',
            full=True,
            linenostart=1
        )
        return highlight(code, PythonLexer(), formatter)
    
    @staticmethod
    def html_to_reportlab_story(html_content: str, styles, font_size: int = 10):
        """Convert HTML with syntax highlighting to ReportLab story elements"""
        story = []
        soup = BeautifulSoup(html_content, 'html.parser')
        
        # Extract CSS styles
        style_tag = soup.find('style')
        css_rules = {}
        if style_tag:
            css_text = style_tag.string
            # Parse basic CSS for color mapping
            import re
            color_pattern = r'\.(\w+)\s*\{\s*color:\s*#([0-9a-fA-F]{6})'
            matches = re.findall(color_pattern, css_text)
            for class_name, color_hex in matches:
                css_rules[class_name] = HexColor(f'#{color_hex}')
        
        # Create custom style for code
        code_style = ParagraphStyle(
            'CustomCode',
            parent=styles['Code'],
            fontSize=font_size,
            leftIndent=0,
            rightIndent=0,
            fontName='Courier',
            textColor=HexColor('#f8f8f2'),  # Default text color
            backColor=HexColor('#272822'),  # Monokai background
            borderColor=HexColor('#272822'),
            borderWidth=1,
            borderPadding=10,
            leading=font_size * 1.5
        )
        
        # Process the code block
        source_div = soup.find('div', class_='source')
        if source_div:
            # Get all the lines
            pre = source_div.find('pre')
            if pre:
                lines = []
                for element in pre.children:
                    if element.name == 'span':
                        # Process spans with syntax highlighting
                        line_parts = []
                        for child in element.children:
                            if hasattr(child, 'get'):
                                class_name = child.get('class', [None])[0] if child.get('class') else None
                                text = child.get_text()
                                if class_name and class_name in css_rules:
                                    color = css_rules[class_name]
                                    line_parts.append(f'<font color="#{color.hexval()[2:]}">{html.escape(text)}</font>')
                                else:
                                    line_parts.append(html.escape(text))
                            else:
                                line_parts.append(html.escape(str(child)))
                        lines.append(''.join(line_parts))
                    elif isinstance(element, str):
                        lines.append(html.escape(element))
                
                # Join all lines and create a preformatted paragraph
                code_text = '<br/>'.join(lines)
                story.append(Paragraph(code_text, code_style))
        
        return story

    @staticmethod
    def generate_pdf(code: str, filename: str, font_size: int = 10, 
                     include_line_numbers: bool = True, page_size: str = "A4"):
        """Generate PDF from Python code with syntax highlighting"""
        try:
            # Validate Python code syntax
            compile(code, '<string>', 'exec')
        except SyntaxError as e:
            logger.warning(f"Syntax error in provided code: {e}")
            # Continue anyway - user might want to save invalid code
        
        # Get page size
        page = A4 if page_size == "A4" else letter
        
        # Create PDF document
        pdf_path = TEMP_DIR / filename
        doc = SimpleDocTemplate(
            str(pdf_path),
            pagesize=page,
            rightMargin=72,
            leftMargin=72,
            topMargin=72,
            bottomMargin=18,
        )
        
        # Build PDF content
        story = []
        styles = getSampleStyleSheet()
        
        # Add title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Title'],
            fontSize=18,
            textColor=HexColor('#333333'),
            spaceAfter=30
        )
        story.append(Paragraph("Python Code Document", title_style))
        
        # Add timestamp
        timestamp_style = ParagraphStyle(
            'Timestamp',
            parent=styles['Normal'],
            fontSize=10,
            textColor=HexColor('#666666'),
            spaceAfter=20
        )
        story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", timestamp_style))
        story.append(Spacer(1, 0.2*inch))
        
        # Add syntax-highlighted code
        highlighted_html = PdfGenerator.get_syntax_highlighted_html(code, include_line_numbers)
        code_story = PdfGenerator.html_to_reportlab_story(highlighted_html, styles, font_size)
        story.extend(code_story)
        
        # Build PDF
        doc.build(story)
        logger.info(f"PDF generated successfully: {filename}")
        return str(pdf_path)

# Cleanup task
async def cleanup_old_files():
    """Remove PDF files older than 1 hour"""
    while True:
        try:
            now = datetime.now()
            for file_path in TEMP_DIR.glob("*.pdf"):
                file_age = now - datetime.fromtimestamp(file_path.stat().st_mtime)
                if file_age > timedelta(hours=1):
                    file_path.unlink()
                    logger.info(f"Deleted old file: {file_path.name}")
        except Exception as e:
            logger.error(f"Error during cleanup: {e}")
        await asyncio.sleep(600)  # Run every 10 minutes

@app.on_event("startup")
async def startup_event():
    """Start background cleanup task"""
    asyncio.create_task(cleanup_old_files())
    logger.info("Server started - cleanup task initiated")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "healthy", "service": "Python to PDF Converter API"}

@app.post("/convert", response_model=ConvertResponse)
@limiter.limit("10/minute")
async def convert_to_pdf(request: CodeRequest, background_tasks: BackgroundTasks):
    """Convert Python code to PDF with syntax highlighting"""
    try:
        # Validate input
        if not request.code.strip():
            raise HTTPException(status_code=400, detail="Code cannot be empty")
        
        if len(request.code) > 100000:  # Limit code size to 100KB
            raise HTTPException(status_code=400, detail="Code too large (max 100KB)")
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        filename = f"python_code_{file_id}.pdf"
        
        # Generate PDF
        pdf_path = PdfGenerator.generate_pdf(
            code=request.code,
            filename=filename,
            font_size=request.font_size,
            include_line_numbers=request.include_line_numbers,
            page_size=request.page_size
        )
        
        # Log the conversion
        logger.info(f"Conversion successful - File ID: {file_id}")
        
        return ConvertResponse(
            file_id=file_id,
            filename=filename,
            message="PDF generated successfully",
            preview_url=f"/preview/{file_id}"
        )
    
    except Exception as e:
        logger.error(f"Conversion failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

@app.get("/download/{file_id}")
@limiter.limit("20/minute")
async def download_pdf(file_id: str):
    """Download generated PDF file"""
    try:
        # Validate file_id format
        uuid.UUID(file_id)
        
        # Find the file
        filename = f"python_code_{file_id}.pdf"
        file_path = TEMP_DIR / filename
        
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="File not found or expired")
        
        logger.info(f"File downloaded: {filename}")
        
        return FileResponse(
            path=str(file_path),
            media_type='application/pdf',
            filename=filename,
            headers={
                "Content-Disposition": f"attachment; filename={filename}"
            }
        )
    
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID format")
    except Exception as e:
        logger.error(f"Download failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Download failed")

@app.get("/preview/{file_id}")
@limiter.limit("20/minute")
async def preview_pdf(file_id: str):
    """Get PDF for preview (inline display)"""
    try:
        # Validate file_id format
        uuid.UUID(file_id)
        
        # Find the file
        filename = f"python_code_{file_id}.pdf"
        file_path = TEMP_DIR / filename
        
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="File not found or expired")
        
        return FileResponse(
            path=str(file_path),
            media_type='application/pdf',
            headers={
                "Content-Disposition": f"inline; filename={filename}"
            }
        )
    
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID format")
    except Exception as e:
        logger.error(f"Preview failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Preview failed")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)