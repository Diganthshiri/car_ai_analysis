import { useState } from "react";
import "@/App.css";
import { Upload, CheckCircle, AlertCircle, Loader2, Car, Wrench } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [slideImage, setSlideImage] = useState(null);
  const [carImage, setCarImage] = useState(null);
  const [engineImage, setEngineImage] = useState(null);
  
  const [slideResult, setSlideResult] = useState(null);
  const [carResult, setCarResult] = useState(null);
  const [engineResult, setEngineResult] = useState(null);
  
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e, step) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (step === 1) setSlideImage({ file, preview: reader.result });
      if (step === 2) setCarImage({ file, preview: reader.result });
      if (step === 3) setEngineImage({ file, preview: reader.result });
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

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const resetAll = () => {
    setCurrentStep(1);
    setSlideImage(null);
    setCarImage(null);
    setEngineImage(null);
    setSlideResult(null);
    setCarResult(null);
    setEngineResult(null);
  };

  return (
    <div className="app-container">
      <div className="hero-section">
        <div className="content-wrapper">
          <div className="header-content">
            <h1 className="main-title">Vehicle Analysis Pro</h1>
            <p className="subtitle">AI-Powered Car & Engine Diagnostics</p>
          </div>

          <div className="progress-indicator">
            <div className="step-circles">
              <div className={`step-circle ${currentStep >= 1 ? 'active' : ''}`} data-testid="step-1-indicator">
                {slideResult ? <CheckCircle className="step-icon" /> : '1'}
              </div>
              <div className={`step-line ${currentStep >= 2 ? 'active' : ''}`}></div>
              <div className={`step-circle ${currentStep >= 2 ? 'active' : ''}`} data-testid="step-2-indicator">
                {carResult ? <CheckCircle className="step-icon" /> : '2'}
              </div>
              <div className={`step-line ${currentStep >= 3 ? 'active' : ''}`}></div>
              <div className={`step-circle ${currentStep >= 3 ? 'active' : ''}`} data-testid="step-3-indicator">
                {engineResult ? <CheckCircle className="step-icon" /> : '3'}
              </div>
            </div>
            <div className="step-labels">
              <span className="step-label">Slide Analysis</span>
              <span className="step-label">Car Color</span>
              <span className="step-label">Engine Check</span>
            </div>
          </div>

          <Card className="analysis-card">
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && 'Step 1: Slide White Pixel Analysis'}
                {currentStep === 2 && 'Step 2: Car Color & Condition'}
                {currentStep === 3 && 'Step 3: Engine Diagnostics'}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 && 'Upload a Google slide image to detect white pixels'}
                {currentStep === 2 && 'Upload a car image for color identification and maintenance recommendations'}
                {currentStep === 3 && 'Upload an engine image to detect any visible issues'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Step 1: Slide Analysis */}
              {currentStep === 1 && (
                <div className="step-content">
                  <div className="upload-section">
                    <label htmlFor="slide-upload" className="upload-area" data-testid="slide-upload-area">
                      {slideImage ? (
                        <img src={slideImage.preview} alt="Slide preview" className="preview-image" />
                      ) : (
                        <div className="upload-placeholder">
                          <Upload className="upload-icon" />
                          <p>Click to upload slide image</p>
                        </div>
                      )}
                    </label>
                    <input
                      id="slide-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelect(e, 1)}
                      className="file-input"
                      data-testid="slide-upload-input"
                    />
                  </div>

                  {slideImage && !slideResult && (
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
                      <div className="result-stats">
                        <div className="stat-item">
                          <span className="stat-label">White Pixels:</span>
                          <span className="stat-value">{slideResult.white_pixel_count.toLocaleString()}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Total Pixels:</span>
                          <span className="stat-value">{slideResult.total_pixels.toLocaleString()}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Percentage:</span>
                          <span className="stat-value">{slideResult.white_pixel_percentage}%</span>
                        </div>
                      </div>
                      <Progress value={slideResult.white_pixel_percentage} className="progress-bar" />
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Car Analysis */}
              {currentStep === 2 && (
                <div className="step-content">
                  <div className="upload-section">
                    <label htmlFor="car-upload" className="upload-area" data-testid="car-upload-area">
                      {carImage ? (
                        <img src={carImage.preview} alt="Car preview" className="preview-image" />
                      ) : (
                        <div className="upload-placeholder">
                          <Car className="upload-icon" />
                          <p>Click to upload car image</p>
                        </div>
                      )}
                    </label>
                    <input
                      id="car-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelect(e, 2)}
                      className="file-input"
                      data-testid="car-upload-input"
                    />
                  </div>

                  {carImage && !carResult && (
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
                      <div className="car-result-grid">
                        <div className="car-result-item">
                          <span className="result-label">Car Color:</span>
                          <span className="result-value-large">{carResult.car_color}</span>
                        </div>
                        <div className="car-result-item">
                          <span className="result-label">Recommendation:</span>
                          <span className={`recommendation-badge ${carResult.recommendation.toLowerCase().includes('good') ? 'good' : 'needs-attention'}`}>
                            {carResult.recommendation}
                          </span>
                        </div>
                      </div>
                      <Separator className="my-4" />
                      <div className="details-section">
                        <p className="details-label">Details:</p>
                        <p className="details-text">{carResult.details}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Engine Analysis */}
              {currentStep === 3 && (
                <div className="step-content">
                  <div className="upload-section">
                    <label htmlFor="engine-upload" className="upload-area" data-testid="engine-upload-area">
                      {engineImage ? (
                        <img src={engineImage.preview} alt="Engine preview" className="preview-image" />
                      ) : (
                        <div className="upload-placeholder">
                          <Wrench className="upload-icon" />
                          <p>Click to upload engine image</p>
                        </div>
                      )}
                    </label>
                    <input
                      id="engine-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelect(e, 3)}
                      className="file-input"
                      data-testid="engine-upload-input"
                    />
                  </div>

                  {engineImage && !engineResult && (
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
                      <div className="engine-status">
                        {engineResult.has_issues ? (
                          <div className="status-badge issues">
                            <AlertCircle className="status-icon" />
                            Issues Detected
                          </div>
                        ) : (
                          <div className="status-badge healthy">
                            <CheckCircle className="status-icon" />
                            No Issues Found
                          </div>
                        )}
                      </div>
                      <Separator className="my-4" />
                      <div className="details-section">
                        <p className="details-label">Analysis:</p>
                        <p className="details-text">{engineResult.analysis}</p>
                      </div>
                      <Separator className="my-4" />
                      <div className="details-section">
                        <p className="details-label">Recommendations:</p>
                        <p className="details-text">{engineResult.recommendations}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="navigation-buttons">
                {currentStep > 1 && (
                  <Button 
                    onClick={prevStep} 
                    variant="outline" 
                    className="nav-button"
                    data-testid="prev-step-button"
                  >
                    Previous Step
                  </Button>
                )}
                {currentStep < 3 && (
                  <Button 
                    onClick={nextStep} 
                    className="nav-button primary"
                    data-testid="next-step-button"
                  >
                    Next Step
                  </Button>
                )}
                {currentStep === 3 && (
                  <Button 
                    onClick={resetAll} 
                    className="nav-button primary"
                    data-testid="reset-button"
                  >
                    Start New Analysis
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default App;