# Project Setup Guide


## ⚠️ CRITICAL: Virtual Environment Warning
**Virtual environments are NOT portable.**
Never copy the `venv` folder from one location to another. If you move the project, you MUST recreate the virtual environment.

## ⚠️ Prerequisites for New Computers
To install `dlib` (required for face recognition) on a new Windows computer, you **MUST** have **Visual Studio C++ Build Tools** installed.
1. Download "Visual Studio Build Tools" from the Microsoft website.
2. During installation, select the **"Desktop development with C++"** workload.
3. Without this, `pip install dlib` will fail with CMake errors.


## 1. Clean Environment Setup
If you have an existing `venv` folder that might be broken:
1. Delete the `venv` folder.
2. Open a NEW terminal (Command Prompt or PowerShell).
3. Run the following commands:

```sh
# Create a fresh virtual environment
python -m venv venv

# Activate it
# Windows (cmd):
venv\Scripts\activate.bat
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

## 2. Verify Installation
Run this command to check if everything is installed correctly:
```sh
pip freeze
```
You should see `Django`, `dlib`, `face_recognition`, and `Pillow` in the list.

## 3. Run the Server
```sh
python manage.py runserver
```
