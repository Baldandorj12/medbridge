@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo   MedBridge - GitHub руу илгээж байна...
echo   ------------------------------------------------

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
  echo   Git repo олдсонгүй. Эхлээд нэг удаа тохируулна:
  echo.
  echo     git init
  echo     git remote add origin https://github.com/Baldandorj12/medbridge.git
  echo     git branch -M main
  echo.
  pause
  exit /b 1
)

git add -A
git commit -m "Шинэчлэлт %date% %time%" 2>nul
if errorlevel 1 echo   ^(Шинэ өөрчлөлт алга^)

git push origin main
if errorlevel 1 (
  echo.
  echo   ✗ Push амжилтгүй. Интернэт эсвэл GitHub нэвтрэлтээ шалгана уу.
  pause
  exit /b 1
)

echo.
echo   ✓ Илгээгдлээ.
echo   1-2 минутын дараа шинэчлэгдэнэ:
echo   https://baldandorj12.github.io/medbridge/
echo.
timeout /t 6 >nul
