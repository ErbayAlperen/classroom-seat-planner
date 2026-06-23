/**
 * Classroom Seat Planner - Professional Seating Management Tool
 *
 * @description A comprehensive classroom seating management application with drag-and-drop
 * functionality, random assignment, seat locking, and PDF export capabilities.
 *
 * @version 1.0.0
 * @date 2026-03-08
 * @license MIT
 *
 * Features:
 * - Dynamic classroom layout (1-10 rows × 1-10 columns)
 * - Drag-and-drop seat assignment
 * - Random seat assignment with lock respect
 * - Individual seat locking
 * - PDF export for printing
 * - LocalStorage data persistence
 * - Responsive design
 * - XSS protection
 *
 * Browser Support: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
 */

(function() {
    'use strict';

    /**
     * Main ClassroomSeatPlanner class
     * Handles all classroom seating functionality
     *
     * @class ClassroomSeatPlanner
     */
    class ClassroomSeatPlanner {
        /**
         * Creates a new ClassroomSeatPlanner instance
         * @constructor
         */
        constructor() {
            // Configuration constants
            this.CONFIG = {
                MIN_ROWS: 1,
                MAX_ROWS: 10,
                MIN_COLS: 1,
                MAX_COLS: 10,
                STORAGE_KEY: 'classroomSeatPlanner_v1',
                DEBOUNCE_DELAY: 300,
                MAX_NAME_LENGTH: 50
            };

            // Application state
            this.state = {
                students: [],
                seats: [],
                rows: 4,
                cols: 6,
                draggedStudent: null,
                draggedSeat: null,
                isLoading: false,
                className: '',
                clickAssignMode: false,
                seatColorScheme: 'default'
            };

            // Available color schemes
            this.colorSchemes = {
                default: { empty: '#f8f9fa', occupied: '#667eea', locked: '#ffd93d' },
                ocean: { empty: '#e3f2fd', occupied: '#2196f3', locked: '#ff9800' },
                forest: { empty: '#e8f5e9', occupied: '#4caf50', locked: '#ff5722' },
                sunset: { empty: '#fff3e0', occupied: '#ff6f00', locked: '#9c27b0' },
                night: { empty: '#e0e0e0', occupied: '#424242', locked: '#ffc107' },
                candy: { empty: '#fce4ec', occupied: '#e91e63', locked: '#00bcd4' }
            };

            // DOM element cache
            this.elements = {};

            // Event listener references for cleanup
            this.listeners = [];

            // Debounced functions cache
            this.debouncedFunctions = {};

            // Initialize the application
            this.init();
        }

        /**
         * Initialize the application
         * @returns {void}
         */
        init() {
            try {
                this.cacheElements();
                this.validateElements();
                this.bindEvents();
                this.createClassroomLayout();
                this.loadFromLocalStorage();
                this.applySeatColors();
                this.updateStats();
                this.setupBeforeUnload();
            } catch (error) {
                this.handleError('Initialization failed', error);
            }
        }

        /**
         * Cache DOM elements for better performance
         * @returns {void}
         */
        cacheElements() {
            const elementIds = [
                'studentName', 'addStudent', 'studentList',
                'totalStudents', 'seatedStudents', 'classroom',
                'rowCount', 'colCount', 'applyLayout',
                'randomAssign', 'randomSingle', 'toggleClickAssign', 'changeSeatColor',
                'clearSeats', 'resetLayout',
                'exportPDF', 'saveData', 'loadDemo',
                'className', 'currentClassName'
            ];

            elementIds.forEach(id => {
                this.elements[id] = document.getElementById(id);
            });
        }

        /**
         * Validate that all required DOM elements exist
         * @throws {Error} If required elements are missing
         * @returns {void}
         */
        validateElements() {
            const requiredElements = Object.keys(this.elements);
            const missingElements = requiredElements.filter(key => !this.elements[key]);

            if (missingElements.length > 0) {
                throw new Error(`Missing required elements: ${missingElements.join(', ')}`);
            }
        }

        /**
         * Bind all event listeners
         * @returns {void}
         */
        bindEvents() {
            // Student management events
            this.addListener(this.elements.addStudent, 'click', () => this.addStudent());
            this.addListener(this.elements.studentName, 'keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addStudent();
                }
            });

            // Input validation
            this.addListener(this.elements.studentName, 'input', () => {
                this.validateNameInput();
            });

            // Layout controls
            this.addListener(this.elements.applyLayout, 'click', () => this.updateLayout());
            this.addListener(this.elements.randomAssign, 'click', () => this.randomAssignment());
            this.addListener(this.elements.randomSingle, 'click', () => this.randomSingleAssignment());
            this.addListener(this.elements.toggleClickAssign, 'click', () => this.toggleClickAssignMode());
            this.addListener(this.elements.changeSeatColor, 'click', () => this.changeSeatColors());
            this.addListener(this.elements.clearSeats, 'click', () => this.clearAllSeats());
            this.addListener(this.elements.resetLayout, 'click', () => this.resetLayout());

            // Class name
            this.addListener(this.elements.className, 'input', () => this.updateClassName());

            // Data management
            this.addListener(this.elements.exportPDF, 'click', () => this.exportToPDF());
            this.addListener(this.elements.saveData, 'click', () => this.saveToLocalStorage(true));
            this.addListener(this.elements.loadDemo, 'click', () => this.loadDemoData());

            // Numeric input validation
            this.addListener(this.elements.rowCount, 'input', (e) => this.validateNumericInput(e));
            this.addListener(this.elements.colCount, 'input', (e) => this.validateNumericInput(e));
        }

        /**
         * Add event listener and store reference for cleanup
         * @param {HTMLElement} element - DOM element
         * @param {string} event - Event name
         * @param {Function} handler - Event handler
         * @returns {void}
         */
        addListener(element, event, handler) {
            if (!element) return;
            element.addEventListener(event, handler);
            this.listeners.push({ element, event, handler });
        }

        /**
         * Setup beforeunload handler for data safety
         * @returns {void}
         */
        setupBeforeUnload() {
            window.addEventListener('beforeunload', () => {
                this.saveToLocalStorage(false);
            });
        }

        /**
         * Validate student name input
         * @returns {void}
         */
        validateNameInput() {
            const input = this.elements.studentName;
            const value = input.value;

            if (value.length > this.CONFIG.MAX_NAME_LENGTH) {
                input.value = value.substring(0, this.CONFIG.MAX_NAME_LENGTH);
            }
        }

        /**
         * Validate numeric input fields
         * @param {Event} e - Input event
         * @returns {void}
         */
        validateNumericInput(e) {
            const input = e.target;
            const value = parseInt(input.value);
            const min = parseInt(input.min);
            const max = parseInt(input.max);

            if (isNaN(value)) {
                input.value = min;
            } else if (value < min) {
                input.value = min;
            } else if (value > max) {
                input.value = max;
            }
        }

        /**
         * Add a new student to the list
         * @returns {void}
         */
        addStudent() {
            const name = this.elements.studentName.value.trim();

            // Validation
            if (!this.validateStudentName(name)) {
                return;
            }

            if (this.isDuplicateStudent(name)) {
                this.showNotification('A student with this name already exists', 'warning');
                return;
            }

            const student = this.createStudentObject(name);
            this.state.students.push(student);

            this.elements.studentName.value = '';
            this.elements.studentName.focus();

            this.renderStudentList();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`${name} added successfully`, 'success');
        }

        /**
         * Validate student name
         * @param {string} name - Student name
         * @returns {boolean} True if valid
         */
        validateStudentName(name) {
            if (!name) {
                this.showNotification('Please enter a student name', 'warning');
                return false;
            }

            if (name.length > this.CONFIG.MAX_NAME_LENGTH) {
                this.showNotification(`Name must be ${this.CONFIG.MAX_NAME_LENGTH} characters or less`, 'warning');
                return false;
            }

            // Check for invalid characters (basic XSS prevention)
            if (/<|>|&lt;|&gt;/.test(name)) {
                this.showNotification('Invalid characters in name', 'warning');
                return false;
            }

            return true;
        }

        /**
         * Check if student name already exists
         * @param {string} name - Student name
         * @returns {boolean} True if duplicate
         */
        isDuplicateStudent(name) {
            return this.state.students.some(s =>
                s.name.toLowerCase() === name.toLowerCase()
            );
        }

        /**
         * Create student object
         * @param {string} name - Student name
         * @returns {Object} Student object
         */
        createStudentObject(name) {
            return {
                id: this.generateUniqueId(),
                name: this.sanitizeInput(name),
                seated: false,
                seatId: null,
                createdAt: Date.now()
            };
        }

        /**
         * Generate unique ID
         * @returns {string} Unique identifier
         */
        generateUniqueId() {
            return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        }

        /**
         * Remove a student from the list
         * @param {string} studentId - Student ID
         * @returns {void}
         */
        removeStudent(studentId) {
            const student = this.state.students.find(s => s.id === studentId);

            if (!student) return;

            if (!confirm(`Remove ${student.name}?`)) {
                return;
            }

            // Remove from seat if seated
            if (student.seated) {
                const seat = this.state.seats.find(s => s.studentId === studentId);
                if (seat) {
                    seat.studentId = null;
                }
            }

            this.state.students = this.state.students.filter(s => s.id !== studentId);

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`${student.name} removed`, 'info');
        }

        /**
         * Render the student list with performance optimization
         * @returns {void}
         */
        renderStudentList() {
            const container = this.elements.studentList;

            // Use DocumentFragment for better performance
            const fragment = document.createDocumentFragment();

            this.state.students.forEach(student => {
                const item = this.createStudentElement(student);
                fragment.appendChild(item);
            });

            // Clear and append all at once
            container.innerHTML = '';
            container.appendChild(fragment);
        }

        /**
         * Create student DOM element
         * @param {Object} student - Student object
         * @returns {HTMLElement} Student element
         */
        createStudentElement(student) {
            const item = document.createElement('div');
            item.className = `student-item ${student.seated ? 'seated' : ''}`;
            item.draggable = true;
            item.dataset.studentId = student.id;
            item.setAttribute('role', 'button');
            item.setAttribute('tabindex', '0');
            item.setAttribute('aria-label', `${student.name}, ${student.seated ? 'seated' : 'unseated'}`);

            const nameSpan = document.createElement('span');
            nameSpan.className = 'student-name';
            nameSpan.textContent = student.name;

            const removeBtn = document.createElement('button');
            removeBtn.className = 'student-remove';
            removeBtn.textContent = 'Remove';
            removeBtn.setAttribute('aria-label', `Remove ${student.name}`);
            removeBtn.dataset.studentId = student.id;

            item.appendChild(nameSpan);
            item.appendChild(removeBtn);

            // Event listeners
            item.addEventListener('dragstart', (e) => this.handleStudentDragStart(e, student));
            item.addEventListener('dragend', (e) => this.handleDragEnd(e));

            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeStudent(student.id);
            });

            // Keyboard accessibility
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    // Could trigger drag or show details
                }
            });

            return item;
        }

        /**
         * Create classroom layout based on rows and columns
         * @returns {void}
         */
        createClassroomLayout() {
            this.state.rows = parseInt(this.elements.rowCount.value);
            this.state.cols = parseInt(this.elements.colCount.value);

            // Preserve existing seat data when resizing
            const oldSeats = [...this.state.seats];
            this.state.seats = [];

            const totalSeats = this.state.rows * this.state.cols;

            for (let i = 0; i < totalSeats; i++) {
                const seatNumber = i + 1;
                const row = Math.floor(i / this.state.cols);
                const col = i % this.state.cols;

                // Try to find existing seat data
                const existingSeat = oldSeats.find(s => s.number === seatNumber);

                this.state.seats.push({
                    id: `seat-${seatNumber}`,
                    number: seatNumber,
                    row: row,
                    col: col,
                    studentId: existingSeat ? existingSeat.studentId : null,
                    locked: existingSeat ? existingSeat.locked : false
                });
            }

            this.renderClassroom();
        }

        /**
         * Update layout when rows/columns change
         * @returns {void}
         */
        updateLayout() {
            const newRows = parseInt(this.elements.rowCount.value);
            const newCols = parseInt(this.elements.colCount.value);

            if (!this.validateLayoutDimensions(newRows, newCols)) {
                return;
            }

            if (this.willLoseSeats(newRows, newCols)) {
                if (!confirm('Changing layout may remove some seated students. Continue?')) {
                    return;
                }
            }

            this.createClassroomLayout();
            this.updateStudentSeatedStatus();
            this.renderStudentList();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`Layout updated to ${newRows}×${newCols}`, 'success');
        }

        /**
         * Validate layout dimensions
         * @param {number} rows - Number of rows
         * @param {number} cols - Number of columns
         * @returns {boolean} True if valid
         */
        validateLayoutDimensions(rows, cols) {
            if (rows < this.CONFIG.MIN_ROWS || rows > this.CONFIG.MAX_ROWS ||
                cols < this.CONFIG.MIN_COLS || cols > this.CONFIG.MAX_COLS) {
                this.showNotification(
                    `Dimensions must be between ${this.CONFIG.MIN_ROWS}-${this.CONFIG.MAX_ROWS}`,
                    'warning'
                );
                return false;
            }
            return true;
        }

        /**
         * Check if layout change will remove seated students
         * @param {number} newRows - New number of rows
         * @param {number} newCols - New number of columns
         * @returns {boolean} True if seats will be lost
         */
        willLoseSeats(newRows, newCols) {
            const newTotalSeats = newRows * newCols;
            const currentSeated = this.state.seats.filter(s => s.studentId).length;
            return newTotalSeats < currentSeated;
        }

        /**
         * Render the classroom grid with performance optimization
         * @returns {void}
         */
        renderClassroom() {
            const container = this.elements.classroom;
            container.style.gridTemplateColumns = `repeat(${this.state.cols}, 1fr)`;

            // Use DocumentFragment for better performance
            const fragment = document.createDocumentFragment();

            this.state.seats.forEach(seat => {
                const seatElement = this.createSeatElement(seat);
                fragment.appendChild(seatElement);
            });

            container.innerHTML = '';
            container.appendChild(fragment);
        }

        /**
         * Create seat DOM element
         * @param {Object} seat - Seat object
         * @returns {HTMLElement} Seat element
         */
        createSeatElement(seat) {
            const seatElement = document.createElement('div');
            seatElement.className = 'seat';
            seatElement.dataset.seatId = seat.id;
            seatElement.setAttribute('role', 'button');
            seatElement.setAttribute('tabindex', '0');

            const student = seat.studentId ?
                this.state.students.find(s => s.id === seat.studentId) : null;

            if (student) {
                seatElement.classList.add('occupied');
                seatElement.draggable = true;
                seatElement.setAttribute('aria-label',
                    `Seat ${seat.number}, occupied by ${student.name}${seat.locked ? ', locked' : ''}`
                );
            } else {
                seatElement.setAttribute('aria-label', `Seat ${seat.number}, empty`);
            }

            if (seat.locked) {
                seatElement.classList.add('locked');
            }

            // Build seat content
            seatElement.innerHTML = this.buildSeatContent(seat, student);

            // Event listeners
            seatElement.addEventListener('dragover', (e) => this.handleSeatDragOver(e));
            seatElement.addEventListener('dragleave', (e) => this.handleSeatDragLeave(e));
            seatElement.addEventListener('drop', (e) => this.handleSeatDrop(e, seat));

            // Click-to-assign mode handler
            seatElement.addEventListener('click', () => this.handleClickAssign(seat));

            if (student) {
                seatElement.addEventListener('dragstart', (e) => this.handleSeatDragStart(e, seat));
                seatElement.addEventListener('dragend', (e) => this.handleDragEnd(e));

                // Add button event listeners
                const lockBtn = seatElement.querySelector('.lock-btn');
                const clearBtn = seatElement.querySelector('.clear-btn');

                if (lockBtn) {
                    lockBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.toggleSeatLock(seat.id);
                    });
                }

                if (clearBtn) {
                    clearBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.clearSeat(seat.id);
                    });
                }
            }

            return seatElement;
        }

        /**
         * Build seat HTML content
         * @param {Object} seat - Seat object
         * @param {Object|null} student - Student object or null
         * @returns {string} HTML content
         */
        buildSeatContent(seat, student) {
            let content = `<span class="seat-number">#${seat.number}</span>`;

            if (seat.locked) {
                content += '<span class="lock-icon" aria-hidden="true">🔒</span>';
            }

            if (student) {
                content += `
                    <span class="seat-name">${this.escapeHtml(student.name)}</span>
                    <div class="seat-controls">
                        <button class="seat-btn lock-btn" aria-label="${seat.locked ? 'Unlock' : 'Lock'} seat">
                            ${seat.locked ? 'Unlock' : 'Lock'}
                        </button>
                        <button class="seat-btn clear-btn" aria-label="Clear seat">Clear</button>
                    </div>
                `;
            } else {
                content += '<span class="seat-name">Empty</span>';
            }

            return content;
        }

        /**
         * Handle student drag start
         * @param {DragEvent} e - Drag event
         * @param {Object} student - Student object
         * @returns {void}
         */
        handleStudentDragStart(e, student) {
            this.state.draggedStudent = student;
            e.currentTarget.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', student.id);
        }

        /**
         * Handle seat drag start (for moving between seats)
         * @param {DragEvent} e - Drag event
         * @param {Object} seat - Seat object
         * @returns {void}
         */
        handleSeatDragStart(e, seat) {
            if (seat.locked) {
                e.preventDefault();
                this.showNotification('Cannot move locked seat', 'warning');
                return;
            }
            this.state.draggedSeat = seat;
            e.currentTarget.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', seat.id);
        }

        /**
         * Handle drag end
         * @param {DragEvent} e - Drag event
         * @returns {void}
         */
        handleDragEnd(e) {
            e.currentTarget.classList.remove('dragging');

            // Remove drag-over class from all seats
            document.querySelectorAll('.seat.drag-over').forEach(seat => {
                seat.classList.remove('drag-over');
            });

            // Reset drag state
            this.state.draggedStudent = null;
            this.state.draggedSeat = null;
        }

        /**
         * Handle seat drag over
         * @param {DragEvent} e - Drag event
         * @returns {void}
         */
        handleSeatDragOver(e) {
            e.preventDefault();
            e.currentTarget.classList.add('drag-over');
            e.dataTransfer.dropEffect = 'move';
        }

        /**
         * Handle seat drag leave
         * @param {DragEvent} e - Drag event
         * @returns {void}
         */
        handleSeatDragLeave(e) {
            // Only remove if actually leaving the element
            if (!e.currentTarget.contains(e.relatedTarget)) {
                e.currentTarget.classList.remove('drag-over');
            }
        }

        /**
         * Handle drop on seat
         * @param {DragEvent} e - Drag event
         * @param {Object} targetSeat - Target seat object
         * @returns {void}
         */
        handleSeatDrop(e, targetSeat) {
            e.preventDefault();
            e.currentTarget.classList.remove('drag-over');

            if (targetSeat.locked) {
                this.showNotification('This seat is locked', 'warning');
                return;
            }

            // Dropping a student from the list
            if (this.state.draggedStudent) {
                this.assignStudentToSeat(this.state.draggedStudent.id, targetSeat.id);
            }
            // Moving between seats
            else if (this.state.draggedSeat) {
                this.swapSeats(this.state.draggedSeat.id, targetSeat.id);
            }

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();
        }

        /**
         * Assign a student to a seat
         * @param {string} studentId - Student ID
         * @param {string} seatId - Seat ID
         * @returns {void}
         */
        assignStudentToSeat(studentId, seatId) {
            const student = this.state.students.find(s => s.id === studentId);
            const seat = this.state.seats.find(s => s.id === seatId);

            if (!student || !seat) return;

            // Clear student from previous seat
            if (student.seated) {
                const oldSeat = this.state.seats.find(s => s.studentId === studentId);
                if (oldSeat) oldSeat.studentId = null;
            }

            // Clear target seat if occupied
            if (seat.studentId) {
                const oldStudent = this.state.students.find(s => s.id === seat.studentId);
                if (oldStudent) {
                    oldStudent.seated = false;
                    oldStudent.seatId = null;
                }
            }

            // Assign new seat
            seat.studentId = studentId;
            student.seated = true;
            student.seatId = seatId;
        }

        /**
         * Swap two seats
         * @param {string} sourceSeatId - Source seat ID
         * @param {string} targetSeatId - Target seat ID
         * @returns {void}
         */
        swapSeats(sourceSeatId, targetSeatId) {
            const sourceSeat = this.state.seats.find(s => s.id === sourceSeatId);
            const targetSeat = this.state.seats.find(s => s.id === targetSeatId);

            if (!sourceSeat || !targetSeat) return;

            // Swap student IDs
            const tempStudentId = sourceSeat.studentId;
            sourceSeat.studentId = targetSeat.studentId;
            targetSeat.studentId = tempStudentId;

            // Update student records
            if (sourceSeat.studentId) {
                const student = this.state.students.find(s => s.id === sourceSeat.studentId);
                if (student) student.seatId = sourceSeatId;
            }

            if (targetSeat.studentId) {
                const student = this.state.students.find(s => s.id === targetSeat.studentId);
                if (student) student.seatId = targetSeatId;
            }
        }

        /**
         * Clear a specific seat
         * @param {string} seatId - Seat ID
         * @returns {void}
         */
        clearSeat(seatId) {
            const seat = this.state.seats.find(s => s.id === seatId);
            if (!seat) return;

            if (seat.studentId) {
                const student = this.state.students.find(s => s.id === seat.studentId);
                if (student) {
                    student.seated = false;
                    student.seatId = null;
                    this.showNotification(`${student.name} removed from seat`, 'info');
                }
            }

            seat.studentId = null;
            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();
        }

        /**
         * Clear all seats
         * @returns {void}
         */
        clearAllSeats() {
            if (!confirm('Clear all seats? Students will remain in the list.')) {
                return;
            }

            this.state.seats.forEach(seat => {
                if (seat.studentId) {
                    const student = this.state.students.find(s => s.id === seat.studentId);
                    if (student) {
                        student.seated = false;
                        student.seatId = null;
                    }
                }
                seat.studentId = null;
            });

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification('All seats cleared', 'success');
        }

        /**
         * Toggle seat lock
         * @param {string} seatId - Seat ID
         * @returns {void}
         */
        toggleSeatLock(seatId) {
            const seat = this.state.seats.find(s => s.id === seatId);
            if (!seat) return;

            seat.locked = !seat.locked;
            this.renderClassroom();
            this.saveToLocalStorage();

            const status = seat.locked ? 'locked' : 'unlocked';
            this.showNotification(`Seat ${seat.number} ${status}`, 'info');
        }

        /**
         * Random seat assignment algorithm
         * @returns {void}
         */
        randomAssignment() {
            if (this.state.students.length === 0) {
                this.showNotification('Please add students first', 'warning');
                return;
            }

            const unseatedStudents = this.state.students.filter(s => !s.seated);

            if (unseatedStudents.length === 0) {
                this.showNotification('All students are already seated', 'info');
                return;
            }

            const emptySeats = this.state.seats.filter(s => !s.studentId && !s.locked);

            if (emptySeats.length < unseatedStudents.length) {
                const message = `Not enough empty seats. ${emptySeats.length} available for ${unseatedStudents.length} students.`;
                this.showNotification(message, 'warning');

                if (!confirm(`${message} Assign as many as possible?`)) {
                    return;
                }
            }

            // Fisher-Yates shuffle for fair randomization - shuffle BOTH students AND seats
            const shuffledStudents = this.shuffleArray([...unseatedStudents]);
            const shuffledSeats = this.shuffleArray([...emptySeats]);
            const seatsToUse = Math.min(shuffledStudents.length, shuffledSeats.length);

            for (let i = 0; i < seatsToUse; i++) {
                this.assignStudentToSeat(shuffledStudents[i].id, shuffledSeats[i].id);
            }

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`${seatsToUse} students randomly assigned`, 'success');
        }

        /**
         * Random single student assignment - assigns ONE random student to ONE random seat
         * @returns {void}
         */
        randomSingleAssignment() {
            const unseatedStudents = this.state.students.filter(s => !s.seated);

            if (unseatedStudents.length === 0) {
                this.showNotification('No unseated students available', 'warning');
                return;
            }

            const emptySeats = this.state.seats.filter(s => !s.studentId && !s.locked);

            if (emptySeats.length === 0) {
                this.showNotification('No empty seats available', 'warning');
                return;
            }

            // Pick random student and random seat
            const randomStudent = unseatedStudents[Math.floor(Math.random() * unseatedStudents.length)];
            const randomSeat = emptySeats[Math.floor(Math.random() * emptySeats.length)];

            this.assignStudentToSeat(randomStudent.id, randomSeat.id);

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`${randomStudent.name} assigned to seat ${randomSeat.number}`, 'success');
        }

        /**
         * Toggle click-to-assign mode
         * @returns {void}
         */
        toggleClickAssignMode() {
            this.state.clickAssignMode = !this.state.clickAssignMode;

            const button = this.elements.toggleClickAssign;

            if (this.state.clickAssignMode) {
                button.classList.add('active');
                this.showNotification('Click-to-Assign Mode ON - Click any empty seat to assign a random student', 'info');
            } else {
                button.classList.remove('active');
                this.showNotification('Click-to-Assign Mode OFF', 'info');
            }
        }

        /**
         * Handle seat click in click-assign mode
         * @param {Object} seat - Seat object
         * @returns {void}
         */
        handleClickAssign(seat) {
            if (!this.state.clickAssignMode) return;
            if (seat.studentId || seat.locked) return;

            const unseatedStudents = this.state.students.filter(s => !s.seated);

            if (unseatedStudents.length === 0) {
                this.showNotification('No unseated students available', 'warning');
                return;
            }

            // Pick random unseated student
            const randomStudent = unseatedStudents[Math.floor(Math.random() * unseatedStudents.length)];

            this.assignStudentToSeat(randomStudent.id, seat.id);

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification(`${randomStudent.name} assigned to seat ${seat.number}`, 'success');
        }

        /**
         * Update class name
         * @returns {void}
         */
        updateClassName() {
            const name = this.elements.className.value.trim();
            this.state.className = name;

            if (name) {
                this.elements.currentClassName.textContent = name;
            } else {
                this.elements.currentClassName.textContent = '';
            }

            this.saveToLocalStorage();
        }

        /**
         * Change seat color scheme
         * @returns {void}
         */
        changeSeatColors() {
            const schemes = Object.keys(this.colorSchemes);
            const currentIndex = schemes.indexOf(this.state.seatColorScheme);
            const nextIndex = (currentIndex + 1) % schemes.length;
            const newScheme = schemes[nextIndex];

            this.state.seatColorScheme = newScheme;
            this.applySeatColors();
            this.saveToLocalStorage();

            const schemeName = newScheme.charAt(0).toUpperCase() + newScheme.slice(1);
            this.showNotification(`Color scheme: ${schemeName}`, 'success');
        }

        /**
         * Apply current color scheme to seats
         * @returns {void}
         */
        applySeatColors() {
            const colors = this.colorSchemes[this.state.seatColorScheme];
            const root = document.documentElement;

            // Create CSS custom properties for current scheme
            root.style.setProperty('--seat-empty-color', colors.empty);
            root.style.setProperty('--seat-occupied-color', colors.occupied);
            root.style.setProperty('--seat-locked-color', colors.locked);
        }

        /**
         * Fisher-Yates shuffle algorithm
         * @param {Array} array - Array to shuffle
         * @returns {Array} Shuffled array
         */
        shuffleArray(array) {
            const shuffled = [...array];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        }

        /**
         * Reset layout to default
         * @returns {void}
         */
        resetLayout() {
            if (!confirm('Reset to default layout? This will clear all seats and reset dimensions.')) {
                return;
            }

            this.elements.rowCount.value = 4;
            this.elements.colCount.value = 6;

            this.state.students.forEach(student => {
                student.seated = false;
                student.seatId = null;
            });

            this.createClassroomLayout();
            this.renderStudentList();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification('Layout reset to default', 'success');
        }

        /**
         * Update statistics display
         * @returns {void}
         */
        updateStats() {
            const seatedCount = this.state.students.filter(s => s.seated).length;
            this.elements.totalStudents.textContent = this.state.students.length;
            this.elements.seatedStudents.textContent = seatedCount;
        }

        /**
         * Update student seated status based on seats
         * @returns {void}
         */
        updateStudentSeatedStatus() {
            this.state.students.forEach(student => {
                const seat = this.state.seats.find(s => s.studentId === student.id);
                student.seated = !!seat;
                student.seatId = seat ? seat.id : null;
            });
        }

        /**
         * Export to PDF using print functionality
         * @returns {void}
         */
        exportToPDF() {
            try {
                // Prepare print template
                const printClassroom = document.getElementById('printClassroom');
                if (!printClassroom) {
                    throw new Error('Print template not found');
                }

                printClassroom.innerHTML = '';
                printClassroom.style.gridTemplateColumns = `repeat(${this.state.cols}, 1fr)`;

                // Use DocumentFragment for better performance
                const fragment = document.createDocumentFragment();

                this.state.seats.forEach(seat => {
                    const seatElement = this.createPrintSeatElement(seat);
                    fragment.appendChild(seatElement);
                });

                printClassroom.appendChild(fragment);

                // Set date
                const printDate = document.querySelector('.print-date');
                if (printDate) {
                    const now = new Date();
                    printDate.textContent = `Generated on ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}`;
                }

                // Trigger print
                window.print();

                this.showNotification('Opening print dialog...', 'info');
            } catch (error) {
                this.handleError('Export failed', error);
            }
        }

        /**
         * Create print-optimized seat element
         * @param {Object} seat - Seat object
         * @returns {HTMLElement} Seat element
         */
        createPrintSeatElement(seat) {
            const seatElement = document.createElement('div');
            seatElement.className = 'seat';

            const student = seat.studentId ?
                this.state.students.find(s => s.id === seat.studentId) : null;

            if (student) {
                seatElement.classList.add('occupied');
            }

            if (seat.locked) {
                seatElement.classList.add('locked');
            }

            seatElement.innerHTML = `
                <span class="seat-number">#${seat.number}</span>
                ${seat.locked ? '<span class="lock-icon">🔒</span>' : ''}
                <span class="seat-name">${student ? this.escapeHtml(student.name) : 'Empty'}</span>
            `;

            return seatElement;
        }

        /**
         * Save data to localStorage with error handling
         * @param {boolean} showMessage - Whether to show success message
         * @returns {void}
         */
        saveToLocalStorage(showMessage = false) {
            try {
                const data = {
                    version: '1.0.0',
                    students: this.state.students,
                    seats: this.state.seats,
                    rows: this.state.rows,
                    cols: this.state.cols,
                    className: this.state.className,
                    seatColorScheme: this.state.seatColorScheme,
                    savedAt: Date.now()
                };

                const serialized = JSON.stringify(data);
                localStorage.setItem(this.CONFIG.STORAGE_KEY, serialized);

                if (showMessage) {
                    this.showNotification('Data saved successfully', 'success');
                }
            } catch (error) {
                if (error.name === 'QuotaExceededError') {
                    this.showNotification('Storage quota exceeded. Please clear some data.', 'error');
                } else {
                    this.handleError('Save failed', error);
                }
            }
        }

        /**
         * Load data from localStorage with validation
         * @returns {void}
         */
        loadFromLocalStorage() {
            try {
                const saved = localStorage.getItem(this.CONFIG.STORAGE_KEY);

                if (!saved) {
                    return; // No saved data
                }

                const data = JSON.parse(saved);

                // Validate data structure
                if (!this.validateSavedData(data)) {
                    throw new Error('Invalid saved data format');
                }

                // Restore state
                this.state.students = data.students || [];
                this.state.seats = data.seats || [];
                this.state.rows = data.rows || 4;
                this.state.cols = data.cols || 6;
                this.state.className = data.className || '';
                this.state.seatColorScheme = data.seatColorScheme || 'default';

                // Update UI
                this.elements.rowCount.value = this.state.rows;
                this.elements.colCount.value = this.state.cols;

                // Update class name display
                if (this.state.className) {
                    this.elements.className.value = this.state.className;
                    this.elements.currentClassName.textContent = this.state.className;
                }

                this.renderStudentList();
                this.renderClassroom();
                this.updateStats();

            } catch (error) {
                this.handleError('Failed to load saved data', error);
                // Continue with default state
            }
        }

        /**
         * Validate saved data structure
         * @param {Object} data - Saved data object
         * @returns {boolean} True if valid
         */
        validateSavedData(data) {
            return data &&
                   Array.isArray(data.students) &&
                   Array.isArray(data.seats) &&
                   typeof data.rows === 'number' &&
                   typeof data.cols === 'number';
        }

        /**
         * Load demo data for testing
         * @returns {void}
         */
        loadDemoData() {
            if (this.state.students.length > 0) {
                if (!confirm('This will replace your current data with demo data. Continue?')) {
                    return;
                }
            }

            // Demo students
            const demoNames = [
                'Emma Johnson', 'Liam Smith', 'Olivia Brown', 'Noah Davis',
                'Ava Wilson', 'Ethan Martinez', 'Sophia Anderson', 'Mason Taylor',
                'Isabella Thomas', 'Logan Moore', 'Mia Jackson', 'Lucas White',
                'Charlotte Harris', 'Alexander Martin', 'Amelia Thompson', 'Benjamin Garcia',
                'Harper Rodriguez', 'Sebastian Lee', 'Evelyn Walker', 'James Hall'
            ];

            this.state.students = demoNames.map((name, index) => ({
                id: `demo-${Date.now()}-${index}`,
                name: name,
                seated: false,
                seatId: null,
                createdAt: Date.now()
            }));

            // Set layout
            this.elements.rowCount.value = 5;
            this.elements.colCount.value = 6;
            this.createClassroomLayout();

            // Assign some students randomly
            const studentsToAssign = this.shuffleArray([...this.state.students]).slice(0, 15);
            studentsToAssign.forEach((student, index) => {
                if (index < this.state.seats.length) {
                    this.assignStudentToSeat(student.id, this.state.seats[index].id);
                }
            });

            // Lock a couple of seats
            if (this.state.seats.length > 8) {
                this.state.seats[3].locked = true;
                this.state.seats[8].locked = true;
            }

            this.renderStudentList();
            this.renderClassroom();
            this.updateStats();
            this.saveToLocalStorage();

            this.showNotification('Demo data loaded! Try all features.', 'success');
        }

        /**
         * Show notification to user
         * @param {string} message - Message text
         * @param {string} type - Notification type (success, warning, error, info)
         * @returns {void}
         */
        showNotification(message, type = 'info') {
            // For now, use native alert
            // Can be enhanced with custom toast notifications
            if (type === 'error' || type === 'warning') {
                alert(message);
            } else {
                // Silent for info and success to avoid notification fatigue
                console.log(`[${type.toUpperCase()}]`, message);
            }
        }

        /**
         * Handle errors gracefully
         * @param {string} context - Error context
         * @param {Error} error - Error object
         * @returns {void}
         */
        handleError(context, error) {
            console.error(`${context}:`, error);
            this.showNotification(`${context}. Please try again.`, 'error');
        }

        /**
         * Sanitize input to prevent XSS
         * @param {string} input - User input
         * @returns {string} Sanitized input
         */
        sanitizeInput(input) {
            const div = document.createElement('div');
            div.textContent = input;
            return div.innerHTML;
        }

        /**
         * Escape HTML to prevent XSS
         * @param {string} text - Text to escape
         * @returns {string} Escaped text
         */
        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        /**
         * Cleanup resources
         * @returns {void}
         */
        destroy() {
            // Remove all event listeners
            this.listeners.forEach(({ element, event, handler }) => {
                if (element) {
                    element.removeEventListener(event, handler);
                }
            });

            this.listeners = [];

            // Save final state
            this.saveToLocalStorage(false);
        }
    }

    /**
     * Initialize the application when DOM is ready
     */
    function initializeApp() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.seatPlanner = new ClassroomSeatPlanner();
            });
        } else {
            window.seatPlanner = new ClassroomSeatPlanner();
        }
    }

    // Start the application
    initializeApp();

})();
