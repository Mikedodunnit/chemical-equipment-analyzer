"""
Generate PDF report for an uploaded dataset using ReportLab.
"""
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch


def build_pdf_report(dataset) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        spaceAfter=12,
    )
    story.append(Paragraph(f"Chemical Equipment Analyzer Report: {dataset.name}", title_style))
    story.append(Spacer(1, 0.3 * inch))

    story.append(Paragraph("Summary", styles['Heading2']))
    story.append(Paragraph(f"Total records: {dataset.total_count}", styles['Normal']))
    story.append(Spacer(1, 0.2 * inch))

    summary = dataset.summary_json
    if summary.get('numeric_stats') or summary.get('averages'):
        if summary.get('numeric_stats'):
            story.append(Paragraph("Numeric stats", styles['Heading3']))
            data = [['Column', 'Average', 'Min', 'Max']]
            for k, v in summary['numeric_stats'].items():
                data.append([k, str(v.get('avg')), str(v.get('min')), str(v.get('max'))])
        else:
            story.append(Paragraph("Averages (numeric columns)", styles['Heading3']))
            data = [['Column', 'Average']]
            for k, v in summary['averages'].items():
                data.append([k, str(v)])
        t = Table(data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
        ]))
        story.append(t)
        story.append(Spacer(1, 0.3 * inch))

    if summary.get('equipment_type_distribution'):
        story.append(Paragraph("Equipment Type Distribution", styles['Heading3']))
        data = [['Type', 'Count']]
        for k, v in summary['equipment_type_distribution'].items():
            data.append([str(k), str(v)])
        t = Table(data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (-1, -1), colors.lightblue),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
        ]))
        story.append(t)

    doc.build(story)
    return buffer
