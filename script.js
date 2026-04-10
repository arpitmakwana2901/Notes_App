// Sticky Notes App - Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const notesGrid = document.getElementById('notesGrid');
    const emptyState = document.getElementById('emptyState');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const noteTitleInput = document.getElementById('noteTitle');
    const noteContentInput = document.getElementById('noteContent');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const themeToggle = document.getElementById('themeToggle');
    const notesCount = document.getElementById('notesCount');
    const sortSelect = document.getElementById('sortSelect');
    const currentYear = document.getElementById('currentYear');
    
    // Modal Elements
    const editModalOverlay = document.getElementById('editModalOverlay');
    const closeEditModal = document.getElementById('closeEditModal');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const editNoteTitle = document.getElementById('editNoteTitle');
    const editNoteContent = document.getElementById('editNoteContent');
    
    const deleteModalOverlay = document.getElementById('deleteModalOverlay');
    const closeDeleteModal = document.getElementById('closeDeleteModal');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    
    // Color picker elements
    const colorOptions = document.querySelectorAll('.color-option');
    
    // App State
    let notes = [];
    let selectedColor = '#ffeb3b'; // Default yellow
    let noteToEdit = null;
    let noteToDelete = null;
    let dragSrcEl = null;
    let isSorting = false; // Flag to prevent recursion
    
    // Set current year in footer
    currentYear.textContent = new Date().getFullYear();
    
    // Initialize the app
    initApp();
    
    function initApp() {
        // Load notes from localStorage
        loadNotesFromStorage();
        
        // Set up event listeners
        setupEventListeners();
        
        // Set initial theme
        setThemeFromPreference();
        
        // Update notes count
        updateNotesCount();
    }
    
    // Load notes from localStorage
    function loadNotesFromStorage() {
        const storedNotes = localStorage.getItem('stickyNotes');
        if (storedNotes) {
            notes = JSON.parse(storedNotes);
            renderNotes();
        } else {
            // Create sample notes on first load
            createSampleNotes();
        }
    }
    
    // Create sample notes for first-time users
    function createSampleNotes() {
        const sampleNotes = [
            {
                id: generateId(),
                title: 'Welcome to Sticky Notes!',
                content: 'This is a sample note. You can edit or delete it.',
                color: '#ffeb3b',
                date: new Date().toISOString(),
                position: { x: 0, y: 0 }
            },
            {
                id: generateId(),
                title: 'How to use this app',
                content: '1. Click "Add Note" to create a new note\n2. Drag notes to reposition them\n3. Use the search bar to find notes\n4. Toggle between light and dark mode',
                color: '#a7ffeb',
                date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                position: { x: 0, y: 0 }
            },
            {
                id: generateId(),
                title: 'Shopping List',
                content: '- Milk\n- Eggs\n- Bread\n- Coffee\n- Fruits',
                color: '#b388ff',
                date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                position: { x: 0, y: 0 }
            },
            {
                id: generateId(),
                title: 'Project Ideas',
                content: '• Weather app with geolocation\n• Recipe finder with API integration\n• Personal finance tracker\n• Fitness workout planner',
                color: '#80d8ff',
                date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                position: { x: 0, y: 0 }
            }
        ];
        
        notes = sampleNotes;
        saveNotesToStorage();
        renderNotes();
    }
    
    // Save notes to localStorage
    function saveNotesToStorage() {
        localStorage.setItem('stickyNotes', JSON.stringify(notes));
    }
    
    // Set up all event listeners
    function setupEventListeners() {
        // Add note button
        addNoteBtn.addEventListener('click', createNote);
        
        // Create note on Enter key in content field
        noteContentInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                createNote();
            }
        });
        
        // Color selection
        colorOptions.forEach(option => {
            option.addEventListener('click', function() {
                // Remove active class from all options
                colorOptions.forEach(opt => opt.classList.remove('active'));
                // Add active class to clicked option
                this.classList.add('active');
                // Update selected color
                selectedColor = this.getAttribute('data-color');
            });
        });
        
        // Set default color as active
        document.querySelector('.color-option[data-color="#ffeb3b"]').classList.add('active');
        
        // Search functionality
        searchInput.addEventListener('input', filterNotes);
        clearSearchBtn.addEventListener('click', clearSearch);
        
        // Theme toggle
        themeToggle.addEventListener('change', toggleTheme);
        
        // Sort functionality
        sortSelect.addEventListener('change', function() {
            sortNotes();
            renderNotes();
        });
        
        // Modal close buttons
        closeEditModal.addEventListener('click', closeEditModalFunc);
        cancelEditBtn.addEventListener('click', closeEditModalFunc);
        
        closeDeleteModal.addEventListener('click', closeDeleteModalFunc);
        cancelDeleteBtn.addEventListener('click', closeDeleteModalFunc);
        
        // Modal overlay clicks
        editModalOverlay.addEventListener('click', function(e) {
            if (e.target === editModalOverlay) closeEditModalFunc();
        });
        
        deleteModalOverlay.addEventListener('click', function(e) {
            if (e.target === deleteModalOverlay) closeDeleteModalFunc();
        });
        
        // Save edited note
        saveEditBtn.addEventListener('click', saveEditedNote);
        
        // Confirm delete
        confirmDeleteBtn.addEventListener('click', deleteNoteConfirmed);
        
        // Allow Enter key to save in edit modal
        editNoteTitle.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') saveEditedNote();
        });
        
        editNoteContent.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                saveEditedNote();
            }
        });
    }
    
    // Generate a unique ID for notes
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    // Create a new note
    function createNote() {
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value.trim();
        
        // Require at least content
        if (!content) {
            noteContentInput.focus();
            return;
        }
        
        const newNote = {
            id: generateId(),
            title: title || 'Untitled',
            content: content,
            color: selectedColor,
            date: new Date().toISOString(),
            position: { x: 0, y: 0 }
        };
        
        notes.unshift(newNote); // Add to beginning of array
        saveNotesToStorage();
        sortNotes(); // Sort after adding
        renderNotes();
        
        // Clear inputs
        noteTitleInput.value = '';
        noteContentInput.value = '';
        noteContentInput.focus();
        
        // Update notes count
        updateNotesCount();
        
        // Show animation for new note
        const newNoteElement = document.querySelector(`[data-id="${newNote.id}"]`);
        if (newNoteElement) {
            newNoteElement.style.animation = 'fadeIn 0.5s ease';
        }
    }
    
    // Render all notes to the grid
    function renderNotes() {
        // Clear the grid
        notesGrid.innerHTML = '';
        
        if (notes.length === 0) {
            emptyState.style.display = 'block';
            notesGrid.appendChild(emptyState);
            return;
        }
        
        emptyState.style.display = 'none';
        
        // Get filtered notes (if search is active)
        let notesToRender = notes;
        const searchTerm = searchInput.value.toLowerCase().trim();
        if (searchTerm) {
            notesToRender = notes.filter(note => 
                note.title.toLowerCase().includes(searchTerm) || 
                note.content.toLowerCase().includes(searchTerm)
            );
            
            if (notesToRender.length === 0) {
                // Show empty state for search results
                const searchEmptyState = document.createElement('div');
                searchEmptyState.className = 'empty-state';
                searchEmptyState.innerHTML = `
                    <i class="fas fa-search"></i>
                    <h3>No notes found</h3>
                    <p>No notes match your search for "${searchTerm}"</p>
                `;
                notesGrid.appendChild(searchEmptyState);
                return;
            }
        }
        
        // Create note cards
        notesToRender.forEach(note => {
            const noteElement = createNoteElement(note);
            notesGrid.appendChild(noteElement);
        });
        
        // Make notes draggable
        makeNotesDraggable();
    }
    
    // Create a note card element
    function createNoteElement(note) {
        const noteElement = document.createElement('div');
        noteElement.className = 'note-card';
        noteElement.setAttribute('data-id', note.id);
        noteElement.style.backgroundColor = note.color;
        
        // Format date
        const noteDate = new Date(note.date);
        const formattedDate = formatDate(noteDate);
        
        // Determine text color based on background brightness
        const textColor = getContrastColor(note.color);
        
        noteElement.innerHTML = `
            <div class="note-header">
                <div class="note-title" style="color: ${textColor}">${escapeHtml(note.title)}</div>
                <div class="note-actions">
                    <button class="note-action-btn edit-btn" title="Edit note">
                        <i class="fas fa-edit" style="color: ${textColor}"></i>
                    </button>
                    <button class="note-action-btn delete-btn" title="Delete note">
                        <i class="fas fa-trash-alt" style="color: ${textColor}"></i>
                    </button>
                </div>
            </div>
            <div class="note-content" style="color: ${textColor}">${formatNoteContent(note.content)}</div>
            <div class="note-footer">
                <div class="note-date" style="color: ${textColor}">${formattedDate}</div>
                <div class="note-color-indicator" style="background-color: ${note.color}; border: 1px solid ${textColor === '#000000' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'}"></div>
            </div>
        `;
        
        // Add event listeners to action buttons
        const editBtn = noteElement.querySelector('.edit-btn');
        const deleteBtn = noteElement.querySelector('.delete-btn');
        
        editBtn.addEventListener('click', () => openEditModal(note));
        deleteBtn.addEventListener('click', () => openDeleteModal(note));
        
        return noteElement;
    }
    
    // Format note content with line breaks
    function formatNoteContent(content) {
        return escapeHtml(content).replace(/\n/g, '<br>');
    }
    
    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Format date to readable string
    function formatDate(date) {
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
    }
    
    // Determine text color based on background brightness
    function getContrastColor(hexColor) {
        // Convert hex to RGB
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        
        // Calculate luminance
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        // Return black for light colors, white for dark colors
        return luminance > 0.5 ? '#000000' : '#ffffff';
    }
    
    // Open edit modal
    function openEditModal(note) {
        noteToEdit = note;
        editNoteTitle.value = note.title;
        editNoteContent.value = note.content;
        
        // Set active color in modal
        const modalColorOptions = editModalOverlay.querySelectorAll('.color-option');
        modalColorOptions.forEach(option => {
            option.classList.remove('active');
            if (option.getAttribute('data-color') === note.color) {
                option.classList.add('active');
            }
        });
        
        // Set selected color
        selectedColor = note.color;
        
        // Add event listeners to modal color options
        modalColorOptions.forEach(option => {
            option.addEventListener('click', function() {
                modalColorOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                selectedColor = this.getAttribute('data-color');
            });
        });
        
        // Show modal
        editModalOverlay.classList.add('active');
        editNoteTitle.focus();
    }
    
    // Close edit modal
    function closeEditModalFunc() {
        editModalOverlay.classList.remove('active');
        noteToEdit = null;
    }
    
    // Save edited note
    function saveEditedNote() {
        if (!noteToEdit) return;
        
        const title = editNoteTitle.value.trim();
        const content = editNoteContent.value.trim();
        
        if (!content) {
            editNoteContent.focus();
            return;
        }
        
        // Update note
        noteToEdit.title = title || 'Untitled';
        noteToEdit.content = content;
        noteToEdit.color = selectedColor;
        noteToEdit.date = new Date().toISOString();
        
        saveNotesToStorage();
        sortNotes();
        renderNotes();
        closeEditModalFunc();
    }
    
    // Open delete confirmation modal
    function openDeleteModal(note) {
        noteToDelete = note;
        deleteModalOverlay.classList.add('active');
    }
    
    // Close delete modal
    function closeDeleteModalFunc() {
        deleteModalOverlay.classList.remove('active');
        noteToDelete = null;
    }
    
    // Delete note after confirmation
    function deleteNoteConfirmed() {
        if (!noteToDelete) return;
        
        // Remove note from array
        notes = notes.filter(note => note.id !== noteToDelete.id);
        saveNotesToStorage();
        sortNotes();
        renderNotes();
        updateNotesCount();
        closeDeleteModalFunc();
    }
    
    // Filter notes based on search input
    function filterNotes() {
        renderNotes();
    }
    
    // Clear search
    function clearSearch() {
        searchInput.value = '';
        renderNotes();
        searchInput.focus();
    }
    
    // Sort notes based on selected option
    function sortNotes() {
        // Prevent infinite recursion
        if (isSorting) return;
        isSorting = true;
        
        const sortValue = sortSelect.value;
        
        try {
            switch(sortValue) {
                case 'date-desc':
                    notes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                    break;
                case 'date-asc':
                    notes.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                    break;
                case 'title-asc':
                    notes.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                case 'title-desc':
                    notes.sort((a, b) => b.title.localeCompare(a.title));
                    break;
            }
        } catch (error) {
            console.error('Error sorting notes:', error);
            // If there's an error, reset to default sort
            sortSelect.value = 'date-desc';
            notes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } finally {
            isSorting = false;
        }
    }
    
    // Update notes count
    function updateNotesCount() {
        const count = notes.length;
        notesCount.textContent = `${count} note${count !== 1 ? 's' : ''}`;
    }
    
    // Toggle between light and dark theme
    function toggleTheme() {
        if (themeToggle.checked) {
            document.body.classList.add('dark-theme');
            localStorage.setItem('stickyNotesTheme', 'dark');
        } else {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('stickyNotesTheme', 'light');
        }
    }
    
    // Set theme based on user preference or localStorage
    function setThemeFromPreference() {
        const savedTheme = localStorage.getItem('stickyNotesTheme');
        
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            themeToggle.checked = true;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            // Use system preference if no saved theme
            document.body.classList.add('dark-theme');
            themeToggle.checked = true;
        }
    }
    
    // Make notes draggable
    function makeNotesDraggable() {
        const noteCards = document.querySelectorAll('.note-card');
        
        noteCards.forEach(note => {
            note.setAttribute('draggable', 'true');
            
            note.addEventListener('dragstart', handleDragStart);
            note.addEventListener('dragover', handleDragOver);
            note.addEventListener('dragenter', handleDragEnter);
            note.addEventListener('dragleave', handleDragLeave);
            note.addEventListener('drop', handleDrop);
            note.addEventListener('dragend', handleDragEnd);
        });
    }
    
    // Drag and drop handlers
    function handleDragStart(e) {
        dragSrcEl = this;
        this.classList.add('dragging');
        
        // Set drag image
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }
    
    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        
        e.dataTransfer.dropEffect = 'move';
        return false;
    }
    
    function handleDragEnter(e) {
        this.classList.add('over');
    }
    
    function handleDragLeave(e) {
        this.classList.remove('over');
    }
    
    function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }
        
        if (dragSrcEl !== this) {
            // Get the IDs of the dragged note and the drop target
            const draggedId = dragSrcEl.getAttribute('data-id');
            const targetId = this.getAttribute('data-id');
            
            // Find the indices of the notes in the array
            const draggedIndex = notes.findIndex(note => note.id === draggedId);
            const targetIndex = notes.findIndex(note => note.id === targetId);
            
            if (draggedIndex !== -1 && targetIndex !== -1) {
                // Remove the dragged note from its current position
                const [draggedNote] = notes.splice(draggedIndex, 1);
                
                // Insert it at the target position
                notes.splice(targetIndex, 0, draggedNote);
                
                // Save and re-render
                saveNotesToStorage();
                renderNotes();
            }
        }
        
        return false;
    }
    
    function handleDragEnd(e) {
        document.querySelectorAll('.note-card').forEach(note => {
            note.classList.remove('over');
            note.classList.remove('dragging');
        });
    }
});