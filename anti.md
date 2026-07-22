Create a responsive Waste Collection Request Portal web application using HTML, CSS, and JavaScript only (no backend).

Project Title:
Waste Collection Request Portal

Theme:
Clean, modern, eco-friendly design with green and white colors, smooth animations, rounded cards, and responsive layout.

Pages/Sections:

1. Home Page
- Hero section with title "Waste Collection Request Portal"
- Short description:
  "Citizens can report waste accumulation, upload images, request pickup, and track complaint resolution."
- Buttons:
  - Report Waste
  - Track Complaint
- Navigation Bar:
  Home | Report | Track | About | Contact

2. Report Waste Page
Create a form containing:
- Citizen Name
- Mobile Number
- Email
- Waste Location
- Waste Type (Plastic, Organic, Medical, Construction, Other)
- Description
- Upload Image
- Date
- Submit Button

Validation:
- All fields required
- Mobile number must contain 10 digits
- Email validation
- Show success popup after submission
- Generate Complaint ID automatically (Example: WC1001)

3. Complaint Tracking Page
Input:
- Complaint ID

Display:
- Complaint ID
- Location
- Waste Type
- Submitted Date
- Current Status

Statuses:
- Submitted
- Assigned
- In Progress
- Resolved

Use JavaScript to simulate status changes.

4. Admin Dashboard
Display cards showing:
- Total Complaints
- Pending
- In Progress
- Resolved

Display complaint table:
- Complaint ID
- Citizen Name
- Location
- Status
- Update Status Button

Allow admin to change complaint status using JavaScript.

5. About Section
Explain:
"This portal helps citizens report waste accumulation easily. Municipal authorities receive complaints, collect waste, and update the complaint status to improve cleanliness and transparency."

6. Contact Section
Display:
- Phone
- Email
- Office Address
- Contact Form

Extra Features:
- Responsive design
- Mobile friendly
- Smooth scrolling navigation
- LocalStorage to save complaints
- Search complaint by Complaint ID
- Complaint history
- Attractive cards
- Hover animations
- Fade-in effects
- Success notifications
- Modern buttons
- Icons using Font Awesome
- Footer with copyright

Technologies:
- HTML5
- CSS3
- Vanilla JavaScript

Folder Structure:
project/
│── index.html
│── style.css
│── script.js
│── images/

The JavaScript should:
- Store complaint details in LocalStorage.
- Generate unique Complaint IDs automatically.
- Display saved complaints.
- Search and track complaints.
- Update complaint status.
- Show success and error messages.
- Validate all form inputs.

The final website should look professional, modern, responsive, and ready to present as a college mini project.