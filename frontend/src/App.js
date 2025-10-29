import { useState } from "react";
import "@/App.css";
import { Upload, CheckCircle, AlertCircle, Loader2, Image as ImageIcon, Car, Wrench } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeSection, setActiveSection] = useState('slide');
  
  const [slideImage, setSlideImage] = useState(null);
  const [carImage, setCarImage] = useState(null);
  const [engineImage, setEngineImage] = useState(null);
  
  const [slideResult, setSlideResult] = useState(null);
  const [carResult, setCarResult] = useState(null);
  const [engineResult, setEngineResult] = useState(null);
  
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'slide') {
        setSlideImage({ file, preview: reader.result });
        setSlideResult(null);
      }
      if (type === 'car') {
        setCarImage({ file, preview: reader.result });
        setCarResult(null);
      }
      if (type === 'engine') {
        setEngineImage({ file, preview: reader.result });
        setEngineResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const analyzeSlide = async () => {
    if (!slideImage) return;
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', slideImage.file);
      
      const response = await axios.post(`${API}/analyze-slide`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSlideResult(response.data);
      toast.success('Slide analyzed successfully!');
    } catch (error) {
      console.error('Error analyzing slide:', error);
      toast.error('Failed to analyze slide');
    } finally {
      setLoading(false);
    }
  };

  const analyzeCar = async () => {
    if (!carImage) return;
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', carImage.file);
      
      const response = await axios.post(`${API}/analyze-car`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setCarResult(response.data);
      toast.success('Car analyzed successfully!');
    } catch (error) {
      console.error('Error analyzing car:', error);
      toast.error('Failed to analyze car');
    } finally {
      setLoading(false);
    }
  };

  const analyzeEngine = async () => {
    if (!engineImage) return;
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', engineImage.file);
      
      const response = await axios.post(`${API}/analyze-engine`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setEngineResult(response.data);
      toast.success('Engine analyzed successfully!');
    } catch (error) {
      console.error('Error analyzing engine:', error);
      toast.error('Failed to analyze engine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Vehicle Analysis</h2>
          <p className="sidebar-subtitle">AI-Powered Diagnostics</p>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeSection === 'slide' ? 'active' : ''}`}
            onClick={() => setActiveSection('slide')}
            data-testid="nav-slide-button"
          >
            <ImageIcon className="nav-icon" />
            <div className="nav-content">
              <span className="nav-title">Slide Analysis</span>
              <span className="nav-description">White pixel detection</span>
            </div>
            {slideResult && <CheckCircle className="nav-check" />}
          </button>

          <button 
            className={`nav-item ${activeSection === 'car' ? 'active' : ''}`}
            onClick={() => setActiveSection('car')}
            data-testid="nav-car-button"
          >
            <Car className="nav-icon" />
            <div className="nav-content">
              <span className="nav-title">Car Color</span>
              <span className="nav-description">Color & condition check</span>
            </div>
            {carResult && <CheckCircle className="nav-check" />}
          </button>

          <button 
            className={`nav-item ${activeSection === 'engine' ? 'active' : ''}`}
            onClick={() => setActiveSection('engine')}
            data-testid="nav-engine-button"
          >
            <Wrench className="nav-icon" />
            <div className="nav-content">
              <span className="nav-title">Engine Check</span>
              <span className="nav-description">Issue detection</span>
            </div>
            {engineResult && <CheckCircle className="nav-check" />}
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Slide Analysis Section */}
        {activeSection === 'slide' && (
          <div className="content-section">
            <Card className="analysis-card">
              <CardHeader>
                <CardTitle>Slide White Pixel Analysis</CardTitle>
                <CardDescription>Upload a Google slide image to detect white pixels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="upload-section">
                  <label htmlFor="slide-upload" className="upload-area" data-testid="slide-upload-area">
                    {slideImage ? (
                      <img src={slideImage.preview} alt="Slide preview" className="preview-image" />
                    ) : (
                      <div className="upload-placeholder">
                        <Upload className="upload-icon" />
                        <p className="upload-text">Click to upload slide image</p>
                        <p className="upload-hint">JPG, PNG, or WEBP</p>
                      </div>
                    )}
                  </label>
                  <input
                    id="slide-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e, 'slide')}
                    className="file-input"
                    data-testid="slide-upload-input"
                  />
                </div>

                {slideImage && (
                  <Button 
                    onClick={analyzeSlide} 
                    disabled={loading} 
                    className="analyze-button"
                    data-testid="analyze-slide-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="button-icon animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Slide'
                    )}
                  </Button>
                )}

                {slideResult && (
                  <div className="result-card" data-testid="slide-result">
                    <h3 className="result-title">Analysis Results</h3>
                    <div className="result-grid">
                      <div className="result-item">
                        <span className="result-label">White Pixels</span>
                        <span className="result-value">{slideResult.white_pixel_count.toLocaleString()}</span>
                      </div>
                      <div className="result-item">
                        <span className="result-label">Total Pixels</span>
                        <span className="result-value">{slideResult.total_pixels.toLocaleString()}</span>
                      </div>
                      <div className="result-item">
                        <span className="result-label">Percentage</span>
                        <span className="result-value">{slideResult.white_pixel_percentage}%</span>
                      </div>
                    </div>
                    <Progress value={slideResult.white_pixel_percentage} className="progress-bar" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Car Analysis Section */}
        {activeSection === 'car' && (
          <div className="content-section">
            <Card className="analysis-card">
              <CardHeader>
                <CardTitle>Car Color & Condition Analysis</CardTitle>
                <CardDescription>Upload a car image for color identification and maintenance recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="upload-section">
                  <label htmlFor="car-upload" className="upload-area" data-testid="car-upload-area">
                    {carImage ? (
                      <img src={carImage.preview} alt="Car preview" className="preview-image" />
                    ) : (
                      <div className="upload-placeholder">
                        <Car className="upload-icon" />
                        <p className="upload-text">Click to upload car image</p>
                        <p className="upload-hint">JPG, PNG, or WEBP</p>
                      </div>
                    )}
                  </label>
                  <input
                    id="car-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e, 'car')}
                    className="file-input"
                    data-testid="car-upload-input"
                  />
                </div>

                {carImage && (
                  <Button 
                    onClick={analyzeCar} 
                    disabled={loading} 
                    className="analyze-button"
                    data-testid="analyze-car-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="button-icon animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Car'
                    )}
                  </Button>
                )}

                {carResult && (
                  <div className="result-card" data-testid="car-result">
                    <h3 className="result-title">Car Analysis Results</h3>
                    <div className="car-details">
                      <div className="detail-item">
                        <span className="detail-label">Car Color</span>
                        <span className="detail-value-large">{carResult.car_color}</span>
                      </div>
                      <Separator className="my-4" />
                      <div className="detail-item">
                        <span className="detail-label">Recommendation</span>
                        <span className={`recommendation-badge ${carResult.recommendation.toLowerCase().includes('good') ? 'good' : 'needs-attention'}`}>
                          {carResult.recommendation}
                        </span>
                      </div>
                      <Separator className="my-4" />
                      <div className="detail-item">
                        <span className="detail-label">Details</span>
                        <p className="detail-text">{carResult.details}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Engine Analysis Section */}
        {activeSection === 'engine' && (
          <div className="content-section">
            <Card className="analysis-card">
              <CardHeader>
                <CardTitle>Engine Diagnostics</CardTitle>
                <CardDescription>Upload an engine image to detect any visible issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="upload-section">
                  <label htmlFor="engine-upload" className="upload-area" data-testid="engine-upload-area">
                    {engineImage ? (
                      <img src={engineImage.preview} alt="Engine preview" className="preview-image" />
                    ) : (
                      <div className="upload-placeholder">
                        <Wrench className="upload-icon" />
                        <p className="upload-text">Click to upload engine image</p>
                        <p className="upload-hint">JPG, PNG, or WEBP</p>
                      </div>
                    )}
                  </label>
                  <input
                    id="engine-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e, 'engine')}
                    className="file-input"
                    data-testid="engine-upload-input"
                  />
                </div>

                {engineImage && (
                  <Button 
                    onClick={analyzeEngine} 
                    disabled={loading} 
                    className="analyze-button"
                    data-testid="analyze-engine-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="button-icon animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Engine'
                    )}
                  </Button>
                )}

                {engineResult && (
                  <div className="result-card" data-testid="engine-result">
                    <h3 className="result-title">Engine Diagnostics</h3>
                    <div className="engine-status-container">
                      {engineResult.has_issues ? (
                        <div className="status-badge issues">
                          <AlertCircle className="status-icon" />
                          <span>Issues Detected</span>
                        </div>
                      ) : (
                        <div className="status-badge healthy">
                          <CheckCircle className="status-icon" />
                          <span>No Issues Found</span>
                        </div>
                      )}
                    </div>
                    <Separator className="my-4" />
                    <div className="detail-item">
                      <span className="detail-label">Analysis</span>
                      <p className="detail-text">{engineResult.analysis}</p>
                    </div>
                    <Separator className="my-4" />
                    <div className="detail-item">
                      <span className="detail-label">Recommendations</span>
                      <p className="detail-text">{engineResult.recommendations}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;