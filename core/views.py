from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from .models import MissingReport, FoundReport
from .serializers import UserSerializer, MissingReportSerializer, FoundReportSerializer
from django.contrib.auth.models import User
import numpy as np
import base64
import io
from PIL import Image

try:
    import face_recognition
except ImportError:
    face_recognition = None
    print("WARNING: face_recognition library not found. Face matching features will be disabled.")


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = UserSerializer

class MissingReportListCreateView(generics.ListCreateAPIView):
    queryset = MissingReport.objects.all()
    serializer_class = MissingReportSerializer
    permission_classes = (permissions.IsAuthenticated,)
    parser_classes = (MultiPartParser, FormParser)

    def perform_create(self, serializer):
        # Save initially to get the file path
        report = serializer.save(user=self.request.user)
        
        # Generate embedding
        try:
            if face_recognition:
                image_path = report.image.path
                print(f"DEBUG: Generating embedding for {image_path}")
                image = face_recognition.load_image_file(image_path)
                encodings = face_recognition.face_encodings(image)
                
                if len(encodings) > 0:
                    print(f"DEBUG: Embedding generated successfully. Length: {len(encodings[0])}")
                    report.set_embedding(encodings[0].tolist())
                    report.save()
                else:
                    print("DEBUG: No face found in the uploaded missing report image.")
            else:
                 print("face_recognition not installed, skipping embedding generation.")
        except Exception as e:
            print(f"Error generating embedding: {e}")

class FoundReportListCreateView(generics.ListCreateAPIView):
    queryset = FoundReport.objects.all()
    serializer_class = FoundReportSerializer
    permission_classes = (permissions.IsAuthenticated,)
    parser_classes = (MultiPartParser, FormParser)

    def perform_create(self, serializer):
        # Save initially to get the file path
        found_report = serializer.save(user=self.request.user)
        
        # Automated Verification Logic
        try:
             if face_recognition:
                print(f"DEBUG: Attempting automated verification for Found Report ID: {found_report.id}")
                image_path = found_report.image.path
                image = face_recognition.load_image_file(image_path)
                unknown_encodings = face_recognition.face_encodings(image)
                
                if len(unknown_encodings) > 0:
                    unknown_encoding = unknown_encodings[0]
                    
                    # Fetch all missing reports with embeddings
                    missing_reports = MissingReport.objects.exclude(embedding__isnull=True)
                    known_encodings = []
                    known_ids = []
                    
                    for report in missing_reports:
                        if report.embedding:
                            known_encodings.append(np.array(report.embedding))
                            known_ids.append(report.id)
                    
                    if known_encodings:
                        distances = face_recognition.face_distance(known_encodings, unknown_encoding)
                        min_distance = np.min(distances)
                        best_match_index = np.argmin(distances)
                        
                        THRESHOLD = 0.6
                        if min_distance < THRESHOLD:
                            print(f"DEBUG: AUTOMATED MATCH FOUND! Missing Report ID: {known_ids[best_match_index]}")
                            matched_missing = MissingReport.objects.get(id=known_ids[best_match_index])
                            
                            # Update Found Report
                            found_report.status = 'VERIFIED'
                            found_report.name = matched_missing.name
                            found_report.age = matched_missing.age
                            found_report.missing_reporter = matched_missing.user
                            found_report.save()
                            
                            # Delete Missing Report
                            matched_missing.delete()
                        else:
                            print("DEBUG: No match found for uploaded found report.")
                            found_report.status = 'UNCONFIRMED'
                            found_report.save()
                    else:
                        print("DEBUG: No missing reports to match against.")
                else:
                    print("DEBUG: No face detected in found report image.")
        except Exception as e:
            print(f"Error in automated verification: {e}")

class LiveIdentifyView(APIView):
    permission_classes = (permissions.AllowAny,)  # Allow any or protected? Requirement says user logs in, but maybe webcam page is protected.

    def post(self, request, *args, **kwargs):
        image_data = request.data.get('image')  # base64 string
        if not image_data:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Decode base64
            format, imgstr = image_data.split(';base64,') 
            ext = format.split('/')[-1] 
            data = base64.b64decode(imgstr) 
            
            # Convert to RGB for face_recognition
            # Using PIL
            image = Image.open(io.BytesIO(data))
            image_np = np.array(image)
            
                # Detect faces
            if face_recognition:
                unknown_encodings = face_recognition.face_encodings(image_np)
                print(f"DEBUG: Found {len(unknown_encodings)} faces in webcam frame.")
                
                if not unknown_encodings:
                     print("DEBUG: No face detected in webcam frame.")
                     return Response({'match': False, 'message': 'No face detected'}, status=status.HTTP_200_OK)

                unknown_encoding = unknown_encodings[0] # Take the first face
                
                # Compare with all Missing Reports that have embeddings
                missing_reports = MissingReport.objects.exclude(embedding__isnull=True)
                known_encodings = []
                known_ids = []
                
                print(f"DEBUG: Checking against {missing_reports.count()} missing reports with embeddings.")

                for report in missing_reports:
                    if report.embedding:
                        known_encodings.append(np.array(report.embedding))
                        known_ids.append(report.id)
                
                if not known_encodings:
                    print("DEBUG: No known embeddings to match against.")
                    return Response({'match': False, 'message': 'No missing reports to match against'}, status=status.HTTP_200_OK)

                # Calculate distances
                distances = face_recognition.face_distance(known_encodings, unknown_encoding)
                min_distance = np.min(distances)
                best_match_index = np.argmin(distances)
                
                print(f"DEBUG: Distances: {distances}")
                print(f"DEBUG: Min distance: {min_distance}")

                # Threshold
                THRESHOLD = 0.6
                if min_distance < THRESHOLD:
                    print(f"DEBUG: MATCH FOUND! Report ID: {known_ids[best_match_index]}")
                    matched_report = MissingReport.objects.get(id=known_ids[best_match_index])
                    serializer = MissingReportSerializer(matched_report)
                    return Response({
                        'match': True,
                        'confidence': (1 - min_distance), # Rough confidence
                        'report': serializer.data
                    })
                else:
                     print("DEBUG: No match found (distance too high).")
                     return Response({'match': False, 'message': 'Unknown person'}, status=status.HTTP_200_OK)
            else:
                 # FALLBACK: If library is missing, mock the behavior for demonstration if requested
                 # For now, return 200 with a message so frontend doesn't crash
                 print("Face recognition module not available.")
                 
                 # MOCK DEMO: If the image is valid, we can simulate a match for testing UI
                 # Uncomment to test UI flow:
                 # match_demo = MissingReport.objects.first()
                 # if match_demo:
                 #    serializer = MissingReportSerializer(match_demo)
                 #    return Response({'match': True, 'confidence': 0.99, 'report': serializer.data})

                 return Response({'match': False, 'message': 'Face recognition library (dlib) missing. Install C++ tools to fix.'}, status=status.HTTP_200_OK)

        except Exception as e:
            print(f"Error in LiveIdentifyView: {e}")
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class MarkIdentifiedView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        missing_id = request.data.get('missing_id')
        if not missing_id:
            return Response({'error': 'Missing ID required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            missing_report = MissingReport.objects.get(id=missing_id)
            
            # Create Found Report
            found_report = FoundReport.objects.create(
                user=request.user, # The user who identified/confirmed it
                missing_reporter=missing_report.user,
                name=missing_report.name,
                age=missing_report.age,
                description=missing_report.description,
                image=missing_report.image, # This will just reference the same file
                location_found="Identified via Live Webcam System"
            )
            
            # Delete Missing Report
            missing_report.delete()
            
            return Response({'message': 'Person marked as found', 'found_id': found_report.id}, status=status.HTTP_201_CREATED)
            
        except MissingReport.DoesNotExist:
            return Response({'error': 'Missing report not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.user == request.user or request.user.is_staff

class MissingReportDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MissingReport.objects.all()
    serializer_class = MissingReportSerializer
    permission_classes = (permissions.IsAuthenticated, IsOwnerOrAdmin)

class FoundReportDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FoundReport.objects.all()
    serializer_class = FoundReportSerializer
    permission_classes = (permissions.IsAuthenticated, IsOwnerOrAdmin)

class UserRoleView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        return Response({'is_admin': request.user.is_staff})

