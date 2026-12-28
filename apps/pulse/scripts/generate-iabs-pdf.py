"""Complete Real's static Texas IABS template without changing its disclosure text.

Requires pypdf and reportlab. Example from apps/pulse:
python scripts/generate-iabs-pdf.py --template path/to/real-texas-iabs.pdf
Without --template, downloads the verified template URL from the disclosure config.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen

from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase.pdfmetrics import stringWidth


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--template', type=Path)
    args = parser.parse_args()
    app = Path(__file__).resolve().parents[1]
    config = json.loads((app / 'config/brokerage-disclosure.json').read_text(encoding='utf-8'))
    if args.template:
        template = args.template.read_bytes()
    else:
        with urlopen(config['templateUrl'], timeout=30) as response:
            template = response.read(5 * 1024 * 1024 + 1)
    if hashlib.sha256(template).hexdigest() != config['templateSha256']:
        raise ValueError('Template changed: inspect its content and layout before regenerating the public PDF.')
    reader = PdfReader(io.BytesIO(template))
    if len(reader.pages) != 1 or reader.get_fields():
        raise ValueError('Expected the reviewed single-page, static Real template.')
    page = reader.pages[0]
    source_text = page.extract_text()
    for role in ['brokerage', 'designatedBroker', 'supervisor']:
        for value in config[role].values():
            if value not in source_text:
                raise ValueError(f'Template does not match the configured {role}: {value}')
    overlay = io.BytesIO()
    canvas = Canvas(overlay, pagesize=(612, 792))
    canvas.setFillColorRGB(0, 0.2, 0.47)
    agent = config['agent']
    for key, x, width in [('name', 29, 170), ('license', 217, 64), ('email', 295, 183), ('phone', 500, 82)]:
        size = 11
        while stringWidth(agent[key], 'Helvetica-Bold', size) > width:
            size -= 0.25
        if size < 8:
            raise ValueError(f'Agent {key} would be too small to read.')
        canvas.setFont('Helvetica-Bold', size)
        canvas.drawString(x, 66, agent[key])
    canvas.save()
    page.merge_page(PdfReader(overlay).pages[0])
    writer = PdfWriter()
    writer.add_page(page)
    writer.add_metadata({'/Title': f"{config['agent']['name']} - {config['brokerage']['name']} - {config['formId']}"})
    destination = app / 'public' / config['pdfPath'].lstrip('/')
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open('wb') as output:
        writer.write(output)
    completed = PdfReader(destination)
    text = completed.pages[0].extract_text()
    if not all(value in text for value in agent.values()):
        raise ValueError('Completed PDF is missing agent contact information.')
    print(f'Wrote {destination}')


if __name__ == '__main__':
    main()
