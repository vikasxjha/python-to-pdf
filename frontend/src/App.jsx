import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import CodeEditor from './components/CodeEditor';
import Header from './components/Header';
import PdfPreview from './components/PdfPreview';
import { Download, FileCode, Settings, Copy, Trash2, Eye } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const SAMPLE_CODE = `# Python to PDF Converter Sample Code
import math
from typing import List, Optional

class Calculator:
    """A simple calculator class with basic operations."""
    
    def __init__(self, precision: int = 2):
        self.precision = precision
        self.history: List[str] = []
    
    def add(self, a: float, b: float) -> float:
        """Add two numbers and return the result."""
        result = round(a + b, self.precision)
        self.history.append(f"{a} + {b} = {result}")
        return result
    
    def factorial(self, n: int) -> int:
        """Calculate factorial of n."""
        if n < 0:
            raise ValueError("Factorial not defined for negative numbers")
        return math.factorial(n)
    
    def fibonacci(self, n: int) -> List[int]:
        """Generate Fibonacci sequence up to n terms."""
        if n <= 0:
            return []
        elif n == 1:
            return [0]
        
        sequence = [0, 1]
        for i in range(2, n):
            sequence.append(sequence[-1] + sequence[-2])
        return sequence

# Example usage
if __name__ == "__main__":
    calc = Calculator(precision=3)
    
    # Basic arithmetic
    print(f"Addition: {calc.add(10.5, 20.3)}")
    
    # Factorial
    print(f"Factorial of 5: {calc.factorial(5)}")
    
    # Fibonacci sequence
    fib_sequence = calc.fibonacci(10)
    print(f"Fibonacci sequence: {fib_sequence}")
    
    # Print history
    print("\\nCalculation History:")
    for item in calc.history:
        print(f"  - {item}")
`;

function App() {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fileId, setFileId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // PDF generation settings
  const [settings, setSettings] = useState({
    fontSize: 10,
    includeLineNumbers: true,
    pageSize: 'A4'
  });

  useEffect(() => {
    // Apply dark mode to document
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleConvert = async () => {
    if (!code.trim()) {
      toast.error('Please enter some Python code');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/convert`, {
        code,
        font_size: settings.fontSize,
        include_line_numbers: settings.includeLineNumbers,
        page_size: settings.pageSize
      });

      setFileId(response.data.file_id);
      toast.success('PDF generated successfully!');
    } catch (error) {
      console.error('Conversion error:', error);
      if (error.response?.status === 429) {
        toast.error('Rate limit exceeded. Please wait a moment.');
      } else {
        toast.error(error.response?.data?.detail || 'Failed to generate PDF');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!fileId) {
      toast.error('No PDF to download. Please convert first.');
      return;
    }

    try {
      window.open(`${API_BASE_URL}/download/${fileId}`, '_blank');
      toast.success('Download started!');
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const handleClear = () => {
    if (code && !window.confirm('Are you sure you want to clear the editor?')) {
      return;
    }
    setCode('');
    setFileId(null);
    toast.success('Editor cleared');
  };

  const handlePreview = () => {
    if (!fileId) {
      toast.error('No PDF to preview. Please convert first.');
      return;
    }
    setShowPreview(true);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <Toaster position="top-right" />
      
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Editor Section */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden">
              <div className="border-b border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileCode className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Python Code Editor
                    </h2>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopy}
                      className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                      title="Copy code"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleClear}
                      className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      title="Clear editor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="h-[600px]">
                <CodeEditor
                  code={code}
                  onChange={setCode}
                  theme={darkMode ? 'vs-dark' : 'light'}
                />
              </div>
            </div>
          </div>
          
          {/* Controls Section */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                PDF Generation
              </h3>
              
              {/* Settings */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Font Size
                  </label>
                  <select
                    value={settings.fontSize}
                    onChange={(e) => setSettings({...settings, fontSize: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="8">8pt</option>
                    <option value="10">10pt</option>
                    <option value="12">12pt</option>
                    <option value="14">14pt</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Page Size
                  </label>
                  <select
                    value={settings.pageSize}
                    onChange={(e) => setSettings({...settings, pageSize: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Include Line Numbers
                  </label>
                  <button
                    onClick={() => setSettings({...settings, includeLineNumbers: !settings.includeLineNumbers})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.includeLineNumbers ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.includeLineNumbers ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleConvert}
                  disabled={loading || !code.trim()}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Converting...</span>
                    </>
                  ) : (
                    <>
                      <FileCode className="w-5 h-5" />
                      <span>Convert to PDF</span>
                    </>
                  )}
                </button>
                
                {fileId && (
                  <>
                    <button
                      onClick={handlePreview}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                      <span>Preview PDF</span>
                    </button>
                    
                    <button
                      onClick={handleDownload}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                    >
                      <Download className="w-5 h-5" />
                      <span>Download PDF</span>
                    </button>
                  </>
                )}
              </div>
              
              {/* Status */}
              {fileId && (
                <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm text-green-800 dark:text-green-400">
                    ✓ PDF ready for download
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                    File will be available for 1 hour
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      {/* PDF Preview Modal */}
      {showPreview && fileId && (
        <PdfPreview
          fileId={fileId}
          apiUrl={API_BASE_URL}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}

export default App;