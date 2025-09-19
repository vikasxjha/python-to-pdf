# Python to PDF Converter

A full-stack web application that converts Python code to beautifully formatted PDF documents with syntax highlighting.

![Python to PDF Converter](https://img.shields.io/badge/Python-3.9+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)
![React](https://img.shields.io/badge/React-18.2+-cyan.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3+-purple.svg)

## Features

### Core Features
- 📝 **Monaco Editor** - Professional code editor with Python syntax highlighting
- 🎨 **Syntax Highlighting** - Beautiful code formatting in generated PDFs using Pygments
- 📄 **PDF Generation** - High-quality PDF output with ReportLab
- 💾 **Download & Preview** - Preview PDFs before downloading
- 🌓 **Dark/Light Mode** - Toggle between themes for comfortable coding

### Advanced Features
- ⚙️ **Customizable Output** - Adjust font size, page size, and line numbers
- 🚦 **Rate Limiting** - Prevent abuse with configurable rate limits
- 🧹 **Auto-Cleanup** - Automatic removal of old PDF files
- 📊 **Error Handling** - Comprehensive error messages and validation
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **ReportLab** - PDF generation with Python
- **Pygments** - Syntax highlighting library
- **BeautifulSoup4** - HTML parsing for syntax highlighting
- **SlowAPI** - Rate limiting middleware

### Frontend
- **React 18** - UI library
- **Monaco Editor** - VS Code's editor component
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Hot Toast** - Toast notifications
- **Lucide React** - Beautiful icons

## Installation

### Prerequisites
- Python 3.9+
- Node.js 16+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
python app.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`

## API Documentation

### Endpoints

#### `POST /convert`
Convert Python code to PDF.

**Request Body:**
```json
{
  "code": "print('Hello, World!')",
  "font_size": 10,
  "include_line_numbers": true,
  "page_size": "A4"
}
```

**Response:**
```json
{
  "file_id": "uuid-string",
  "filename": "python_code_uuid.pdf",
  "message": "PDF generated successfully",
  "preview_url": "/preview/uuid-string"
}
```

#### `GET /download/{file_id}`
Download the generated PDF file.

#### `GET /preview/{file_id}`
Get PDF for inline preview.

### Rate Limits
- `/convert`: 10 requests per minute
- `/download` & `/preview`: 20 requests per minute

## Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8000
```

### PDF Settings

Customize PDF generation in the frontend:

```javascript
{
  fontSize: 10,        // 8, 10, 12, 14
  includeLineNumbers: true,
  pageSize: 'A4'      // 'A4' or 'Letter'
}
```

## Project Structure

```
python-to-pdf-converter/
├── backend/
│   ├── app.py                 # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── temp_pdfs/             # Temporary PDF storage
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main application component
│   │   ├── components/       # React components
│   │   │   ├── CodeEditor.jsx
│   │   │   ├── Header.jsx
│   │   │   └── PdfPreview.jsx
│   │   ├── index.js          # Application entry point
│   │   └── index.css         # Global styles
│   ├── package.json          # Node dependencies
│   ├── vite.config.js        # Vite configuration
│   └── tailwind.config.js    # TailwindCSS configuration
└── README.md                 # Documentation
```

## Features in Detail

### Syntax Highlighting
The application uses Pygments to generate syntax-highlighted HTML, which is then converted to PDF format using ReportLab. The Monokai theme provides excellent readability.

### Auto-Cleanup
PDF files are automatically deleted after 1 hour to prevent server storage issues. A background task runs every 10 minutes to clean up old files.

### Error Handling
- Validates Python syntax before generating PDF
- File size limits (100KB max)
- Comprehensive error messages
- Graceful fallback for invalid code

### Security
- Rate limiting to prevent abuse
- UUID-based file naming to prevent conflicts
- CORS configuration for secure API access
- Input validation and sanitization

## Development

### Running Tests

Backend tests:
```bash
cd backend
pytest tests/
```

Frontend tests:
```bash
cd frontend
npm test
```

### Building for Production

Backend:
```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --workers 4
```

Frontend:
```bash
npm run build
```

## Deployment

### Docker Deployment

Create a `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend/temp_pdfs:/app/temp_pdfs
    environment:
      - PYTHONUNBUFFERED=1

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://backend:8000
    depends_on:
      - backend
```

### Cloud Deployment

The application can be deployed to:
- **Backend**: Heroku, AWS Lambda, Google Cloud Run, DigitalOcean App Platform
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront, GitHub Pages

## Troubleshooting

### Common Issues

1. **PDF Generation Fails**
   - Check Python code syntax
   - Ensure file size is under 100KB
   - Verify ReportLab is properly installed

2. **CORS Errors**
   - Update CORS origins in `app.py`
   - Ensure frontend API URL is correct

3. **Rate Limiting**
   - Wait 60 seconds between requests
   - Adjust limits in backend configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Monaco Editor for the excellent code editor
- ReportLab for PDF generation capabilities
- Pygments for syntax highlighting
- FastAPI for the modern Python web framework

## Support

For issues and questions, please open a GitHub issue or contact the maintainers.

---

Built with ❤️ using Python and React