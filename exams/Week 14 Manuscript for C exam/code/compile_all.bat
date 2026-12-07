@echo off
call "C:\Program Files\Microsoft Visual Studio\18\Community\VC\Auxiliary\Build\vcvars64.bat" >nul 2>&1
if errorlevel 1 (
    echo Cannot find Visual Studio C++ tools.
    exit /b 1
)
cd /d "%~dp0"
for %%F in (task1_vehicle.cpp task2_airline.cpp task3_hotel.cpp task4_library.cpp extra_clock.cpp extra_point.cpp extra_login.cpp extra_fruit.cpp extra_dynamic.cpp extra_student.cpp) do (
    echo.
    echo ===== Building %%F =====
    cl /nologo /EHsc /std:c++17 /utf-8 /W4 "%%F" /Fe:"%%~nF.exe" /Fo:"%%~nF.obj"
    if errorlevel 1 exit /b 1
)
echo.
echo All programs compiled successfully.
