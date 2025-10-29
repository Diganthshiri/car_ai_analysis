import requests
import sys
import os
from datetime import datetime
from PIL import Image
import io
import base64

class CarAnalysisAPITester:
    def __init__(self, base_url="https://carinsight.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {}
        
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, timeout=30)
                else:
                    headers['Content-Type'] = 'application/json'
                    response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text}")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def create_test_image(self, width=100, height=100, color=(255, 255, 255)):
        """Create a test image"""
        image = Image.new('RGB', (width, height), color)
        img_bytes = io.BytesIO()
        image.save(img_bytes, format='PNG')
        img_bytes.seek(0)
        return img_bytes

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test POST status
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data={"client_name": f"test_client_{datetime.now().strftime('%H%M%S')}"}
        )
        
        if success:
            # Test GET status
            self.run_test("Get Status Checks", "GET", "status", 200)
        
        return success

    def test_analyze_slide(self):
        """Test slide analysis endpoint"""
        # Create a test image with white pixels
        test_image = self.create_test_image(100, 100, (255, 255, 255))  # White image
        
        files = {'file': ('test_slide.png', test_image, 'image/png')}
        success, response = self.run_test(
            "Analyze Slide - White Pixels",
            "POST",
            "analyze-slide",
            200,
            files=files
        )
        
        if success and response:
            # Verify response structure
            required_fields = ['white_pixel_count', 'total_pixels', 'white_pixel_percentage']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            # For a white image, should have high white pixel percentage
            if response.get('white_pixel_percentage', 0) < 90:
                print(f"❌ Expected high white pixel percentage for white image, got {response.get('white_pixel_percentage')}%")
                return False
            
            print(f"   White pixels: {response['white_pixel_count']}/{response['total_pixels']} ({response['white_pixel_percentage']}%)")
        
        return success

    def test_analyze_car(self):
        """Test car analysis endpoint"""
        # Create a test car image (blue color)
        test_image = self.create_test_image(200, 150, (0, 100, 200))  # Blue-ish color
        
        files = {'file': ('test_car.png', test_image, 'image/png')}
        success, response = self.run_test(
            "Analyze Car - Color Detection",
            "POST",
            "analyze-car",
            200,
            files=files
        )
        
        if success and response:
            # Verify response structure
            required_fields = ['car_color', 'recommendation', 'details']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            print(f"   Car Color: {response['car_color']}")
            print(f"   Recommendation: {response['recommendation']}")
            print(f"   Details: {response['details']}")
        
        return success

    def test_analyze_engine(self):
        """Test engine analysis endpoint"""
        # Create a test engine image
        test_image = self.create_test_image(300, 200, (100, 100, 100))  # Gray color
        
        files = {'file': ('test_engine.png', test_image, 'image/png')}
        success, response = self.run_test(
            "Analyze Engine - Issue Detection",
            "POST",
            "analyze-engine",
            200,
            files=files
        )
        
        if success and response:
            # Verify response structure
            required_fields = ['has_issues', 'analysis', 'recommendations']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            print(f"   Has Issues: {response['has_issues']}")
            print(f"   Analysis: {response['analysis']}")
            print(f"   Recommendations: {response['recommendations']}")
        
        return success

    def test_invalid_file_upload(self):
        """Test invalid file upload handling"""
        # Test with non-image file
        files = {'file': ('test.txt', io.BytesIO(b'not an image'), 'text/plain')}
        success, response = self.run_test(
            "Invalid File Upload",
            "POST",
            "analyze-slide",
            500,  # Expecting error
            files=files
        )
        return not success  # We expect this to fail, so success is when it fails

def main():
    print("🚀 Starting Car Analysis API Tests")
    print("=" * 50)
    
    # Setup
    tester = CarAnalysisAPITester()
    
    # Run all tests
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Status Endpoints", tester.test_status_endpoints),
        ("Slide Analysis", tester.test_analyze_slide),
        ("Car Analysis", tester.test_analyze_car),
        ("Engine Analysis", tester.test_analyze_engine),
    ]
    
    for test_name, test_func in tests:
        print(f"\n📋 Running {test_name} tests...")
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test suite {test_name} failed with error: {str(e)}")
            tester.failed_tests.append({
                'name': test_name,
                'error': str(e)
            })
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failed in tester.failed_tests:
            error_msg = failed.get('error', f"Expected {failed.get('expected')}, got {failed.get('actual')}")
            print(f"   - {failed['name']}: {error_msg}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())