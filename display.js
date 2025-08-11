/**
 * Enhanced Display.js - Handle student records display functionality
 * 
 * This file manages the display and management of student records including:
 * - Loading and displaying student data
 * - Search and filter functionality
 * - Edit and delete operations
 * - Dynamic scrollbar management
 * - Real-time data updates
 * 
 * @author Student Registration System
 * @version 1.0
 */

class StudentRecordsDisplay {
    /**
     * Initialize the display system
     * Sets up data arrays and initializes all display functionality
     */
    constructor() {
        this.students = []; // Array to store all student records
        this.filteredStudents = []; // Array to store filtered results
        this.editingStudent = null; // Currently editing student (if any)
        this.init();
    }

    /**
     * Initialize all display components
     * Loads data, sets up event listeners, and renders initial view
     */
    init() {
        this.loadStudents();
        this.setupEventListeners();
        this.renderRecords();
        this.setupDynamicScrollbar();
    }

    /**
     * Load student data from localStorage
     * Retrieves and parses stored student records for display
     */
    loadStudents() {
        // Load students from localStorage
        const storedStudents = localStorage.getItem('students');
        this.students = storedStudents ? JSON.parse(storedStudents) : [];
        this.filteredStudents = [...this.students]; // Initialize filtered array
    }

    /**
     * Set up all event listeners for search and filter functionality
     * Handles real-time search, course filtering, and clear operations
     */
    setupEventListeners() {
        // Search functionality - filter as user types
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterRecords();
            });
        }

        // Course filter - filter by selected course
        const courseFilter = document.getElementById('courseFilter');
        if (courseFilter) {
            courseFilter.addEventListener('change', () => {
                this.filterRecords();
            });
        }

        // Clear filters - reset all search and filter inputs
        const clearFiltersBtn = document.getElementById('clearFilters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }
    }

    /**
     * Set up dynamic scrollbar functionality
     * Automatically shows/hides scrollbar based on table content width
     */
    setupDynamicScrollbar() {
        // Add dynamic vertical scrollbar functionality for table body
        const tableContainer = document.querySelector('.table-responsive');
        if (!tableContainer) return;

        const MAX_TABLE_HEIGHT_PX = 360; // approx. 6-8 rows visible depending on viewport

        const applyVerticalScrollIfNeeded = () => {
            const tableElement = tableContainer.querySelector('table');
            if (!tableElement) return;

            // Calculate current table height
            const tableHeight = tableElement.offsetHeight;

            if (tableHeight > MAX_TABLE_HEIGHT_PX) {
                tableContainer.style.maxHeight = `${MAX_TABLE_HEIGHT_PX}px`;
                tableContainer.style.overflowY = 'auto';
            } else {
                tableContainer.style.maxHeight = '';
                tableContainer.style.overflowY = '';
            }
        };

        // Initial apply and on resize
        applyVerticalScrollIfNeeded();
        window.addEventListener('resize', applyVerticalScrollIfNeeded);

        // Re-apply after each render (called explicitly after render)
        this.applyVerticalScrollIfNeeded = applyVerticalScrollIfNeeded;
    }

    /**
     * Update scrollbar visibility based on table content
     * @param {HTMLElement} container - The table container element
     */
    updateScrollbar(container) {
        const table = container.querySelector('table');
        if (table && table.scrollWidth > container.clientWidth) {
            // Show scrollbar when content overflows
            container.style.overflowX = 'auto';
            this.addCustomScrollbar(container);
        } else {
            // Hide scrollbar when content fits
            container.style.overflowX = 'hidden';
        }
    }

    /**
     * Add custom scrollbar styling and behavior
     * @param {HTMLElement} container - The table container element
     */
    addCustomScrollbar(container) {
        // Remove existing custom scrollbar to prevent duplicates
        const existingScrollbar = container.querySelector('.custom-scrollbar');
        if (existingScrollbar) {
            existingScrollbar.remove();
        }

        // Create custom scrollbar element
        const scrollbar = document.createElement('div');
        scrollbar.className = 'custom-scrollbar';
        scrollbar.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            transition: opacity 0.3s ease;
        `;

        // Position container for scrollbar placement
        container.style.position = 'relative';
        container.appendChild(scrollbar);

        // Update scrollbar thumb position on scroll
        container.addEventListener('scroll', () => {
            this.updateScrollbarThumb(container, scrollbar);
        });

        // Show/hide scrollbar on hover for better UX
        container.addEventListener('mouseenter', () => {
            scrollbar.style.opacity = '1';
        });

        container.addEventListener('mouseleave', () => {
            scrollbar.style.opacity = '0.3';
        });
    }

    /**
     * Update scrollbar thumb position based on scroll position
     * @param {HTMLElement} container - The table container
     * @param {HTMLElement} scrollbar - The scrollbar thumb element
     */
    updateScrollbarThumb(container, scrollbar) {
        const scrollLeft = container.scrollLeft;
        const scrollWidth = container.scrollWidth;
        const clientWidth = container.clientWidth;
        
        // Calculate thumb width and position
        const thumbWidth = (clientWidth / scrollWidth) * clientWidth;
        const thumbLeft = (scrollLeft / (scrollWidth - clientWidth)) * (clientWidth - thumbWidth);

        // Update thumb dimensions
        scrollbar.style.width = `${thumbWidth}px`;
        scrollbar.style.left = `${thumbLeft}px`;
    }

    /**
     * Filter student records based on search term and course selection
     * Updates the filtered results and re-renders the table
     */
    filterRecords() {
        const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
        const courseFilter = document.getElementById('courseFilter')?.value || '';

        // Filter students based on search term and course
        this.filteredStudents = this.students.filter(student => {
            // Check if student matches search term (name, ID, or email)
            const matchesSearch = 
                student.studentName.toLowerCase().includes(searchTerm) ||
                student.studentId.toLowerCase().includes(searchTerm) ||
                student.emailId.toLowerCase().includes(searchTerm);
            
            // Check if student matches course filter
            const matchesCourse = courseFilter === '' || student.course === courseFilter;
            
            // Return true if both conditions are met
            return matchesSearch && matchesCourse;
        });

        this.renderRecords();
    }

    /**
     * Clear all search and filter inputs
     * Resets the filtered results to show all students
     */
    clearFilters() {
        const searchInput = document.getElementById('searchInput');
        const courseFilter = document.getElementById('courseFilter');
        
        // Clear input values
        if (searchInput) searchInput.value = '';
        if (courseFilter) courseFilter.value = '';
        
        // Reset filtered results to show all students
        this.filteredStudents = [...this.students];
        this.renderRecords();
    }

    /**
     * Render the student records table
     * Updates the table content and handles empty state
     */
    renderRecords() {
        const tbody = document.getElementById('studentRecords');
        const emptyState = document.getElementById('emptyState');
        const recordCount = document.getElementById('recordCount');

        if (!tbody) return;

        // Update record count display
        if (recordCount) {
            recordCount.textContent = `Total Records: ${this.filteredStudents.length}`;
        }

        // Handle empty state when no records are found
        if (this.filteredStudents.length === 0) {
            tbody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        // Hide empty state and clear table
        if (emptyState) emptyState.classList.add('hidden');
        tbody.innerHTML = '';

        // Create table rows for each filtered student
        this.filteredStudents.forEach((student, index) => {
            const row = this.createStudentRow(student, index);
            tbody.appendChild(row);
        });

        // Update scrollbar after rendering (with delay for DOM updates)
        setTimeout(() => {
            const tableContainer = document.querySelector('.table-responsive');
            if (tableContainer) {
                this.updateScrollbar(tableContainer);
                if (typeof this.applyVerticalScrollIfNeeded === 'function') {
                    this.applyVerticalScrollIfNeeded();
                }
            }
        }, 100);
    }

    /**
     * Create a table row for a student record
     * @param {Object} student - The student data object
     * @param {number} index - The index of the student in the filtered array
     * @returns {HTMLElement} - The created table row element
     */
    createStudentRow(student, index) {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-colors';
        
        // Check if this student is currently being edited
        if (this.editingStudent && this.editingStudent.studentId === student.studentId) {
            row.innerHTML = this.createEditRow(student, index);
        } else {
            row.innerHTML = this.createViewRow(student, index);
        }

        return row;
    }

    /**
     * Create HTML for a view-only table row
     * @param {Object} student - The student data object
     * @param {number} index - The index of the student
     * @returns {string} - HTML string for the view row
     */
    createViewRow(student, index) {
        return `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${this.escapeHtml(student.studentName)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${this.escapeHtml(student.studentId)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${this.escapeHtml(student.emailId)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${this.escapeHtml(student.contactNumber)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    ${this.escapeHtml(student.course)}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button 
                        onclick="studentDisplay.editStudent(${index})" 
                        class="text-blue-600 hover:text-blue-900 transition-colors"
                    >
                        Edit
                    </button>
                    <button 
                        onclick="studentDisplay.deleteStudent(${index})" 
                        class="text-red-600 hover:text-red-900 transition-colors"
                    >
                        Delete
                    </button>
                </div>
            </td>
        `;
    }

    /**
     * Create HTML for an editable table row
     * @param {Object} student - The student data object
     * @param {number} index - The index of the student
     * @returns {string} - HTML string for the edit row
     */
    createEditRow(student, index) {
        return `
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="text" value="${this.escapeHtml(student.studentName)}" 
                       class="edit-input" data-field="studentName" 
                       style="width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px;">
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="text" value="${this.escapeHtml(student.studentId)}" 
                       class="edit-input" data-field="studentId" 
                       style="width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px;">
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="email" value="${this.escapeHtml(student.emailId)}" 
                       class="edit-input" data-field="emailId" 
                       style="width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px;">
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="tel" value="${this.escapeHtml(student.contactNumber)}" 
                       class="edit-input" data-field="contactNumber" 
                       style="width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px;">
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <select class="edit-input" data-field="course" 
                        style="width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px;">
                    <option value="Web Development" ${student.course === 'Web Development' ? 'selected' : ''}>Web Development</option>
                    <option value="Data Science" ${student.course === 'Data Science' ? 'selected' : ''}>Data Science</option>
                    <option value="AI & ML" ${student.course === 'AI & ML' ? 'selected' : ''}>AI & ML</option>
                    <option value="Mobile Development" ${student.course === 'Mobile Development' ? 'selected' : ''}>Mobile Development</option>
                    <option value="Cybersecurity" ${student.course === 'Cybersecurity' ? 'selected' : ''}>Cybersecurity</option>
                </select>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button 
                        onclick="studentDisplay.saveStudent(${index})" 
                        class="text-green-600 hover:text-green-900 transition-colors"
                    >
                        Save
                    </button>
                    <button 
                        onclick="studentDisplay.cancelEdit()" 
                        class="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </td>
        `;
    }

    /**
     * Start editing a student record
     * @param {number} index - The index of the student to edit
     */
    editStudent(index) {
        this.editingStudent = { ...this.filteredStudents[index] };
        this.renderRecords();
    }

    /**
     * Save changes to a student record
     * @param {number} index - The index of the student being edited
     */
    saveStudent(index) {
        const row = document.querySelector(`tr:nth-child(${index + 1})`);
        if (!row) return;

        const inputs = row.querySelectorAll('.edit-input');
        const updatedStudent = { ...this.editingStudent };

        // Collect updated values from form inputs
        inputs.forEach(input => {
            const field = input.dataset.field;
            updatedStudent[field] = input.value.trim();
        });

        // Validate the updated data before saving
        if (!this.validateStudentData(updatedStudent)) {
            return;
        }

        // Check for duplicate student ID (excluding current student)
        const duplicateId = this.students.find(s => 
            s.studentId === updatedStudent.studentId && 
            s.studentId !== this.editingStudent.studentId
        );

        if (duplicateId) {
            this.showNotification('Student ID already exists!', 'error');
            return;
        }

        // Update the student in the main array
        const originalIndex = this.students.findIndex(s => s.studentId === this.editingStudent.studentId);
        if (originalIndex !== -1) {
            this.students[originalIndex] = updatedStudent;
            this.saveStudents();
            this.loadStudents();
            this.filterRecords();
            this.editingStudent = null;
            this.showNotification('Student updated successfully!', 'success');
        }
    }

    /**
     * Cancel editing and return to view mode
     */
    cancelEdit() {
        this.editingStudent = null;
        this.renderRecords();
    }

    /**
     * Validate student data during editing
     * @param {Object} student - The student data to validate
     * @returns {boolean} - Whether the data is valid
     */
    validateStudentData(student) {
        // Name validation - letters and spaces only, 2-50 characters
        if (!student.studentName || !/^[a-zA-Z\s]{2,50}$/.test(student.studentName)) {
            this.showNotification('Name should contain only letters (2-50 characters)', 'error');
            return false;
        }

        // Student ID validation - 4-10 digits only
        if (!student.studentId || !/^\d{4,10}$/.test(student.studentId)) {
            this.showNotification('Student ID should be 4-10 digits', 'error');
            return false;
        }

        // Email validation - proper email format
        if (!student.emailId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.emailId)) {
            this.showNotification('Please enter a valid email address', 'error');
            return false;
        }

        // Contact number validation - 10-15 digits only
        if (!student.contactNumber || !/^\d{10,15}$/.test(student.contactNumber)) {
            this.showNotification('Contact number should be 10-15 digits', 'error');
            return false;
        }

        // Course validation - must be selected
        if (!student.course) {
            this.showNotification('Please select a course', 'error');
            return false;
        }

        return true;
    }

    /**
     * Delete a student record
     * @param {number} index - The index of the student to delete
     */
    deleteStudent(index) {
        if (confirm('Are you sure you want to delete this student record?')) {
            const studentToDelete = this.filteredStudents[index];
            // Remove student from main array
            this.students = this.students.filter(student => 
                student.studentId !== studentToDelete.studentId
            );
            this.saveStudents();
            this.loadStudents();
            this.filterRecords();
            this.showNotification('Student deleted successfully!', 'success');
        }
    }

    /**
     * Save student data to localStorage
     * Converts array to JSON string for persistent storage
     */
    saveStudents() {
        localStorage.setItem('students', JSON.stringify(this.students));
    }

    /**
     * Escape HTML characters to prevent XSS attacks
     * @param {string} text - The text to escape
     * @returns {string} - The escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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

// Initialize the display system when DOM is loaded and expose globally
let studentDisplay;
document.addEventListener('DOMContentLoaded', () => {
    studentDisplay = new StudentRecordsDisplay();
    window.studentDisplay = studentDisplay;
});