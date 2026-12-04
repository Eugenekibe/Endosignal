from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from app.schemas import AssessmentResult
from app.services.ml import FEATURE_LABELS

LEVEL_COLORS = {
    "urgent": colors.red,
    "high": colors.orangered,
    "moderate": colors.orange,
    "low": colors.green,
}

CLINICIAN_QUESTIONS = [
    "Could my symptoms be related to endometriosis?",
    "What investigations would you recommend next?",
    "Are there treatment options I should know about?",
]


def build_pdf(assessment: AssessmentResult) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2*cm, rightMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)
    styles = getSampleStyleSheet()
    story = []

    # Title
    title_style = ParagraphStyle("title", parent=styles["Title"], fontSize=20, textColor=colors.HexColor("#6B21A8"))
    story.append(Paragraph("ENDOSIGNAL", title_style))
    story.append(Paragraph("Endometriosis Decision Support", styles["Normal"]))
    story.append(Spacer(1, 0.4*cm))

    # Meta
    date_str = assessment.created_at.strftime("%d %b %Y %H:%M UTC") if assessment.created_at else ""
    meta = [
        ["Reference", assessment.ref_code],
        ["Date", date_str],
        ["Channel", assessment.channel.upper()],
        ["Status", assessment.status.upper()],
    ]
    meta_table = Table(meta, colWidths=[4*cm, 12*cm])
    meta_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 0.4*cm))

    # Risk level banner
    level_color = LEVEL_COLORS.get(assessment.level, colors.grey)
    level_text = assessment.level.upper()
    prob_text = f"  (probability: {assessment.probability:.0%})" if assessment.probability is not None else ""
    banner_style = ParagraphStyle("banner", fontSize=14, textColor=colors.white,
                                  backColor=level_color, borderPadding=6)
    story.append(Paragraph(f"Risk Level: {level_text}{prob_text}", banner_style))
    story.append(Spacer(1, 0.3*cm))

    # Urgent reasons
    if assessment.urgent_reasons:
        story.append(Paragraph("<b>⚠ Urgent Flags</b>", styles["Normal"]))
        for r in assessment.urgent_reasons:
            story.append(Paragraph(f"• {r}", styles["Normal"]))
        story.append(Spacer(1, 0.3*cm))

    # Advice
    story.append(Paragraph("<b>Advice</b>", styles["Normal"]))
    story.append(Paragraph(assessment.advice, styles["Normal"]))
    story.append(Spacer(1, 0.3*cm))

    # Top factors
    if assessment.top_factors:
        story.append(Paragraph("<b>Key Contributing Factors</b>", styles["Normal"]))
        factor_data = [["Factor", "Impact"]] + [
            [f["label"], f"{f['impact']:+.3f}"] for f in assessment.top_factors
        ]
        ft = Table(factor_data, colWidths=[13*cm, 3*cm])
        ft.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6B21A8")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F3E8FF")]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(ft)
        story.append(Spacer(1, 0.3*cm))

    # Answers table
    story.append(Paragraph("<b>Symptom Answers</b>", styles["Normal"]))
    ans_data = [["Question", "Answer"]]
    for key, val in assessment.answers.items():
        label = FEATURE_LABELS.get(key, key.replace("_", " ").title())
        display = "Yes" if val == 1 else ("No" if val == 0 else str(val))
        ans_data.append([label, display])
    ans_table = Table(ans_data, colWidths=[13*cm, 3*cm])
    ans_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6B21A8")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F3E8FF")]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    story.append(ans_table)
    story.append(Spacer(1, 0.3*cm))

    # Questions to ask clinician
    story.append(Paragraph("<b>Questions to Ask Your Clinician</b>", styles["Normal"]))
    for q in CLINICIAN_QUESTIONS:
        story.append(Paragraph(f"• {q}", styles["Normal"]))
    story.append(Spacer(1, 0.4*cm))

    # Disclaimer
    disclaimer_style = ParagraphStyle("disc", parent=styles["Normal"], fontSize=8,
                                      textColor=colors.grey, borderPadding=4,
                                      backColor=colors.HexColor("#F9FAFB"))
    story.append(Paragraph(
        "Decision support only. Not a diagnosis. Model trained on simulated data. "
        "Always consult a qualified healthcare professional.",
        disclaimer_style,
    ))

    doc.build(story)
    return buf.getvalue()
