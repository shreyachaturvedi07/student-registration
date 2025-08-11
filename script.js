/**
 * Enhanced JavaScript functionality for Student Registration System
 * 
 * This file handles all registration form functionality including:
 * - Form validation and submission
 * - Real-time input validation
 * - Data persistence using localStorage
 * - User notifications and feedback
 * 
 * @author Student Registration System
 * @version 1.0
 */

class StudentRegistrationSystem {
    /**
     * Initialize the registration system
     * Sets up the students array and initializes all functionality
     */
    constructor() {
        this.students = []; // Array to store all student records
        this.init();
    }

    /**
     * Initialize all system components
     * Loads existing data and sets up event listeners
     */
    init() {
        this.loadStudents();
        this.setupEventListeners();
        this.setupValidation();
    }

    /**
     * Load student data from localStorage
     * Retrieves and parses stored student records
     */
    loadStudents() {
        const storedStudents = localStorage.getItem('students');
        this.students = storedStudents ? JSON.parse(storedStudents) : [];
    }

    /**
     * Set up all event listeners for form interactions
     * Handles form submission and real-time validation
     */
    setupEventListeners() {
        // Form submission handler
        const form = document.getElementById('registrationForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Real-time validation for all input fields
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            // Validate field when user leaves it (blur event)
            input.addEventListener('blur', () => this.validateField(input));
            // Clear error styling when user starts typing
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    /**
     * Set up input validation rules for different field types
     * Prevents invalid characters and enforces format requirements
     */
    setupValidation() {
        // Student ID validation - only allow numbers
        const studentIdInput = document.getElementById('studentId');
        if (studentIdInput) {
            studentIdInput.addEventListener('input', (e) => {
                // Remove any non-numeric characters
                e.target.value = e.target.value.replace(/[^0-9]/g, '');
            });
        }

        // Contact number validation - only allow numbers, max 15 digits
        const contactInput = document.getElementById('contactNumber');
        if (contactInput) {
            contactInput.addEventListener('input', (e) => {
                // Remove any non-numeric characters
                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                // Limit to 15 digits maximum
                if (e.target.value.length > 15) {
                    e.target.value = e.target.value.slice(0, 15);
                }
            });
        }

        // Student name validation - only allow letters and spaces
        const nameInput = document.getElementById('studentName');
        if (nameInput) {
            nameInput.addEventListener('input', (e) => {
                // Remove any characters that aren't letters or spaces
                e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
            });
        }
    }

    /**
     * Validate a single form field based on its type and requirements
     * @param {HTMLElement} field - The input field to validate
     * @returns {boolean} - Whether the field is valid
     */
    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        // Remove existing error styling before validation
        this.clearFieldError(field);

        // Validate based on field type
        switch (fieldName) {
            case 'studentName':
                if (!value) {
                    errorMessage = 'Student name is required';
                    isValid = false;
                } else if (!/^[a-zA-Z\s]{2,50}$/.test(value)) {
                    errorMessage = 'Name should contain only letters (2-50 characters)';
                    isValid = false;
                }
                break;

            case 'studentId':
                if (!value) {
                    errorMessage = 'Student ID is required';
                    isValid = false;
                } else if (!/^\d{4,10}$/.test(value)) {
                    errorMessage = 'Student ID should be 4-10 digits';
                    isValid = false;
                } else if (this.isStudentIdExists(value)) {
                    errorMessage = 'Student ID already exists';
                    isValid = false;
                }
                break;

            case 'emailId':
                if (!value) {
                    errorMessage = 'Email is required';
                    isValid = false;
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errorMessage = 'Please enter a valid email address';
                    isValid = false;
                }
                break;

            case 'contactNumber':
                if (!value) {
                    errorMessage = 'Contact number is required';
                    isValid = false;
                } else if (!/^\d{10,15}$/.test(value)) {
                    errorMessage = 'Contact number should be 10-15 digits';
                    isValid = false;
                }
                break;

            case 'course':
                if (!value) {
                    errorMessage = 'Please select a course';
                    isValid = false;
                }
                break;
        }

        // Show error message if validation failed
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    /**
     * Validate the entire form by checking all required fields
     * @returns {boolean} - Whether all fields are valid
     */
    validateForm() {
        const fields = ['studentName', 'studentId', 'emailId', 'contactNumber', 'course'];
        let isValid = true;

        // Check each required field
        fields.forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (field && !this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    /**
     * Display error styling and message for a field
     * @param {HTMLElement} field - The field with the error
     * @param {string} message - The error message to display
     */
    showFieldError(field, message) {
        // Add error styling to the field
        field.classList.add('error');
        
        // Create or update error message element
        let errorElement = field.parentNode.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            field.parentNode.appendChild(errorElement);
        }
        
        // Set error message content and styling
        errorElement.textContent = message;
        errorElement.style.color = 'var(--danger-color)';
        errorElement.style.fontSize = '0.75rem';
        errorElement.style.marginTop = '0.25rem';
    }

    /**
     * Clear error styling and message for a field
     * @param {HTMLElement} field - The field to clear errors from
     */
    clearFieldError(field) {
        // Remove error styling
        field.classList.remove('error');
        
        // Remove error message element
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    /**
     * Check if a student ID already exists in the system
     * @param {string} studentId - The student ID to check
     * @returns {boolean} - Whether the ID already exists
     */
    isStudentIdExists(studentId) {
        return this.students.some(student => student.studentId === studentId);
    }

    /**
     * Handle form submission and process student registration
     * @param {Event} e - The form submission event
     */
    handleFormSubmit(e) {
        e.preventDefault(); // Prevent default form submission

        // Validate all form fields before processing
        if (!this.validateForm()) {
            this.showNotification('Please fix the errors before submitting.', 'error');
            return;
        }

        // Collect form data using FormData API
        const formData = new FormData(e.target);
        const studentData = {
            studentName: formData.get('studentName').trim(),
            studentId: formData.get('studentId').trim(),
            emailId: formData.get('emailId').trim(),
            contactNumber: formData.get('contactNumber').trim(),
            course: formData.get('course'),
            registrationDate: new Date().toISOString() // Add timestamp
        };

        // Prevent adding an entirely empty row (defensive check)
        const isCompletelyEmpty = (
            studentData.studentName === '' &&
            studentData.studentId === '' &&
            studentData.emailId === '' &&
            studentData.contactNumber === '' &&
            (!studentData.course || studentData.course === '')
        );
        if (isCompletelyEmpty) {
            this.showNotification('Please fill in the form before submitting.', 'error');
            return;
        }

        // Check for duplicate student ID
        if (this.isStudentIdExists(studentData.studentId)) {
            this.showNotification('A student with this ID already exists.', 'error');
    return;
  }

        // Add student to array and save to localStorage
        this.students.push(studentData);
        this.saveStudents();

        // Show success notification
        this.showNotification('Student registered successfully!', 'success');

        // Reset form for next entry
        e.target.reset();

        // Update records section if present (same-page or other page)
        if (window.studentDisplay) {
            window.studentDisplay.loadStudents();
            window.studentDisplay.renderRecords();
        }
    }

    /**
     * Save student data to localStorage
     * Converts array to JSON string for storage
     */
    saveStudents() {
        localStorage.setItem('students', JSON.stringify(this.students));
    }

    /**
     * Display notification messages to the user
     * @param {string} message - The message to display
     * @param {string} type - The type of notification ('success' or 'error')
     */
    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Apply styling for the notification
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '1rem 1.5rem';
        notification.style.borderRadius = '8px';
        notification.style.color = 'white';
        notification.style.fontWeight = '500';
        notification.style.zIndex = '10000';
        notification.style.animation = 'slideInRight 0.3s ease';
        
        // Set background color based on notification type
        if (type === 'success') {
            notification.style.background = 'linear-gradient(135deg, var(--success-color) 0%, #047857 100%)';
        } else {
            notification.style.background = 'linear-gradient(135deg, var(--danger-color) 0%, #b91c1c 100%)';
        }

        // Add notification to page
        document.body.appendChild(notification);

        // Remove notification after 3 seconds with fade-out animation
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the registration system when DOM is loaded
let registrationSystem;
document.addEventListener('DOMContentLoaded', () => {
    registrationSystem = new StudentRegistrationSystem();
});

// Add CSS animations for notification system
const style = document.createElement('style');
style.textContent = `
    /* Slide-in animation for notifications */
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    /* Slide-out animation for notifications */
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    /* Error styling for form fields */
    .form-group input.error,
    .form-group select.error {
        border-color: var(--danger-color);
        box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
    }
`;
document.head.appendChild(style);

// Export for global access (used by display page)
window.registrationSystem = registrationSystem;
