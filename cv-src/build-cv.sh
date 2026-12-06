#!/bin/sh
# Rebuilds cv.pdf from cv-print.html. Needs: weasyprint (pip), fonts Noto Naskh Arabic / Noto Sans Arabic.
cd "$(dirname "$0")" && weasyprint cv-print.html cv.pdf && pdfinfo cv.pdf | grep Pages
