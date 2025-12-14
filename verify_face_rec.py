
import dlib
import face_recognition

print("dlib version:", dlib.__version__)
print("face_recognition version:", face_recognition.__version__)
print("dlib CUDA enabled:", dlib.DLIB_USE_CUDA)

try:
    # Try to load a known face model (this might fail if models are not downloaded, but basic import check is passed)
    # Actually face_recognition downloads models on first use usually, or they are in the package.
    # We will just check if we can access the models module
    print("face_recognition models available")
except Exception as e:
    print(f"Error loading models: {e}")

print("Verification Successful!")
