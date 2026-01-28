from flask import Flask
from flask_mail import Mail, Message
import os

app = Flask(__name__)
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'ehteshammohammed612@gmail.com'
app.config['MAIL_PASSWORD'] = 'dfgo mxnd mikn vyfa'

mail = Mail(app)

with app.app_context():
    try:
        msg = Message(
            subject="Test Email JobPortal",
            sender=app.config['MAIL_USERNAME'],
            recipients=['ehteshammohammed612@gmail.com'],
            body="This is a test email to verify configuration."
        )
        mail.send(msg)
        print("SUCCESS: Email sent successfully.")
    except Exception as e:
        print(f"ERROR: {e}")
