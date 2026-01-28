from flask_mail import Mail, Message
from flask import current_app, render_template_string
import logging

logger = logging.getLogger(__name__)

def send_email(subject, recipient, body_html):
    """Send an email using Flask-Mail"""
    try:
        msg = Message(
            subject=subject,
            sender=current_app.config['MAIL_USERNAME'],
            recipients=[recipient]
        )
        msg.html = body_html
        
        # Use current_app context to send
        mail = current_app.extensions['mail']
        mail.send(msg)
        logger.info(f"Email sent to {recipient}: {subject}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {recipient}: {e}")
        return False

def send_welcome_email(user):
    """Send welcome email to new registered user"""
    subject = "Welcome to JobPortal!"
    
    body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">Welcome, {user.full_name}!</h2>
        <p>Thank you for joining JobPortal. We're excited to have you on board.</p>
        <p>You can now:</p>
        <ul>
            <li>Create a professional profile</li>
            <li>Upload your resume</li>
            <li>Apply to jobs worldwide</li>
            <li>Get AI-powered job recommendations</li>
        </ul>
        <p>Get started by completing your profile!</p>
        <a href="http://localhost:3000/profile" style="background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px;">Go to Profile</a>
    </div>
    """
    
    return send_email(subject, user.email, body)

def send_application_received_email(application):
    """Send confirmation email to candidate"""
    subject = f"Application Received: {application.job.title}"
    
    body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">Application Successfully Submitted</h2>
        <p>Hi {application.applicant.full_name},</p>
        <p>Your application for <strong>{application.job.title}</strong> at <strong>{application.job.company.name}</strong> has been received.</p>
        <p>The employer will review your application and get back to you soon.</p>
        <p>Best of luck!</p>
    </div>
    """
    
    return send_email(subject, application.applicant.email, body)

def send_new_application_email(employer, application):
    """Send notification email to employer"""
    subject = f"New Application: {application.job.title}"
    
    body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">New Candidate Applied!</h2>
        <p>Hi {employer.full_name},</p>
        <p><strong>{application.applicant.full_name}</strong> has just applied for <strong>{application.job.title}</strong>.</p>
        <p><strong>Experience:</strong> {application.applicant.experience_years if hasattr(application.applicant, 'experience_years') else 'Not specified'} years</p>
        <p><strong>Skills:</strong> {application.applicant.skills}</p>
        <a href="http://localhost:3000/employer/dashboard" style="background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px;">Review Application</a>
    </div>
    """
    
    return send_email(subject, employer.email, body)

def send_status_update_email(application, status):
    """Send status update email to candidate"""
    subject = f"Update on your application for {application.job.title}"
    
    status_msg = ""
    color = "#4f46e5"
    
    if status == 'shortlisted':
        status_msg = "Good news! Your application has been <strong>shortlisted</strong>."
        color = "#9333ea"
    elif status == 'accepted':
        status_msg = "Congratulations! You have been <strong>accepted</strong> for the position."
        color = "#16a34a"
    elif status == 'rejected':
        status_msg = "Thank you for your interest. Unfortunately, the employer has decided not to proceed with your application at this time."
        color = "#ef4444"
    
    body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: {color};">Application Update</h2>
        <p>Hi {application.applicant.full_name},</p>
        <p>There has been an update on your application for <strong>{application.job.title}</strong> at <strong>{application.job.company.name}</strong>.</p>
        <p style="font-size: 16px; margin: 20px 0;">{status_msg}</p>
        <p>Check the dashboard for more details.</p>
        <a href="http://localhost:3000/applications" style="background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px;">View Application</a>
    </div>
    """
    
    return send_email(subject, application.applicant.email, body)
