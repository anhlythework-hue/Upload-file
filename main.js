// Image Upload & Management Application - Core JavaScript
// Professional photo management with advanced features

class ImageManager {
    constructor() {
        this.uploadedImages = JSON.parse(localStorage.getItem('uploadedImages') || '[]');
        this.userPreferences = JSON.parse(localStorage.getItem('userPreferences') || '{}');
        this.currentView = 'grid';
        this.selectedImages = new Set();
        this.searchTerm = '';
        this.sortBy = 'date';
        this.filterTag = 'all';
        
        this.initializeEventListeners();
        this.loadUserPreferences();
        this.initializeAnimations();
    }

    // Initialize core event listeners
    initializeEventListeners() {
        // File upload handling
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        
        if (uploadZone && fileInput) {
            uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
            uploadZone.addEventListener('drop', this.handleDrop.bind(this));
            uploadZone.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        }

        // Navigation handling
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeNavigation();
            this.initializeSearch();
            this.initializeViewControls();
            this.initializeBatchOperations();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
    }

    // Drag and drop functionality
    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        const uploadZone = document.getElementById('uploadZone');
        uploadZone.classList.add('drag-over');
        
        // Animate drag over effect
        if (typeof anime !== 'undefined') {
            anime({
                targets: uploadZone,
                scale: 1.02,
                duration: 200,
                easing: 'easeOutQuad'
            });
        }
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        const uploadZone = document.getElementById('uploadZone');
        uploadZone.classList.remove('drag-over');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
        
        // Reset animation
        if (typeof anime !== 'undefined') {
            anime({
                targets: uploadZone,
                scale: 1,
                duration: 300,
                easing: 'easeOutElastic(1, .8)'
            });
        }
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    // Process uploaded files
    async processFiles(files) {
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length === 0) {
            this.showNotification('No valid image files selected', 'error');
            return;
        }

        for (const file of validFiles) {
            await this.uploadFile(file);
        }
    }

    validateFile(file) {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        const maxSize = 10 * 1024 * 1024; // 10MB limit
        
        if (!validTypes.includes(file.type)) {
            this.showNotification(`Invalid file type: ${file.name}`, 'error');
            return false;
        }
        
        if (file.size > maxSize) {
            this.showNotification(`File too large: ${file.name}`, 'error');
            return false;
        }
        
        return true;
    }

    async uploadFile(file) {
        const imageId = this.generateId();
        const progressContainer = this.createProgressContainer(file.name, imageId);
        
        try {
            // Simulate upload progress
            await this.simulateUpload(progressContainer, imageId);
            
            // Create image object
            const imageData = {
                id: imageId,
                name: file.name,
                size: file.size,
                type: file.type,
                uploadDate: new Date().toISOString(),
                tags: [],
                category: 'uncategorized',
                url: URL.createObjectURL(file),
                thumbnail: await this.createThumbnail(file)
            };
            
            this.uploadedImages.push(imageData);
            this.saveToStorage();
            this.displayImage(imageData);
            this.updateStatistics();
            
            this.showNotification(`Uploaded: ${file.name}`, 'success');
            
        } catch (error) {
            this.showNotification(`Upload failed: ${file.name}`, 'error');
            this.removeProgressContainer(imageId);
        }
    }

    async simulateUpload(progressContainer, imageId) {
        const progressBar = progressContainer.querySelector('.progress-fill');
        const progressText = progressContainer.querySelector('.progress-text');
        
        return new Promise((resolve) => {
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    setTimeout(resolve, 300);
                }
                
                progressBar.style.width = `${progress}%`;
                progressText.textContent = `${Math.round(progress)}%`;
            }, 100);
        });
    }

    createProgressContainer(fileName, imageId) {
        const progressContainer = document.createElement('div');
        progressContainer.className = 'upload-progress';
        progressContainer.id = `progress-${imageId}`;
        progressContainer.innerHTML = `
            <div class="progress-info">
                <span class="file-name">${fileName}</span>
                <span class="progress-text">0%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
        `;
        
        const progressArea = document.getElementById('uploadProgress');
        if (progressArea) {
            progressArea.appendChild(progressContainer);
        }
        
        return progressContainer;
    }

    removeProgressContainer(imageId) {
        const progressContainer = document.getElementById(`progress-${imageId}`);
        if (progressContainer) {
            progressContainer.remove();
        }
    }

    // Thumbnail generation
    async createThumbnail(file) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                const size = 200;
                canvas.width = size;
                canvas.height = size;
                
                // Center crop to square
                const ratio = Math.max(size / img.width, size / img.height);
                const x = (size - img.width * ratio) / 2;
                const y = (size - img.height * ratio) / 2;
                
                ctx.drawImage(img, 0, 0, img.width, img.height, x, y, img.width * ratio, img.height * ratio);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            
            img.src = URL.createObjectURL(file);
        });
    }

    // Display image in gallery
    displayImage(imageData) {
        const gallery = document.getElementById('imageGallery');
        if (!gallery) return;
        
        const imageCard = this.createImageCard(imageData);
        gallery.appendChild(imageCard);
        
        // Animate card appearance
        if (typeof anime !== 'undefined') {
            anime({
                targets: imageCard,
                opacity: [0, 1],
                translateY: [20, 0],
                duration: 500,
                easing: 'easeOutQuad'
            });
        }
    }

    createImageCard(imageData) {
        const card = document.createElement('div');
        card.className = 'image-card';
        card.dataset.imageId = imageData.id;
        card.dataset.tags = imageData.tags.join(',');
        
        card.innerHTML = `
            <div class="image-wrapper">
                <img src="${imageData.thumbnail}" alt="${imageData.name}" loading="lazy">
                <div class="image-overlay">
                    <button class="btn-select" title="Select image">
                        <i class="icon-check"></i>
                    </button>
                    <button class="btn-view" title="View full size">
                        <i class="icon-eye"></i>
                    </button>
                    <button class="btn-edit" title="Edit image">
                        <i class="icon-edit"></i>
                    </button>
                </div>
            </div>
            <div class="image-info">
                <h4 class="image-name">${imageData.name}</h4>
                <div class="image-meta">
                    <span class="image-size">${this.formatFileSize(imageData.size)}</span>
                    <span class="upload-date">${this.formatDate(imageData.uploadDate)}</span>
                </div>
                <div class="image-tags">
                    ${imageData.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        `;
        
        this.attachCardEventListeners(card, imageData);
        return card;
    }

    attachCardEventListeners(card, imageData) {
        const selectBtn = card.querySelector('.btn-select');
        const viewBtn = card.querySelector('.btn-view');
        const editBtn = card.querySelector('.btn-edit');
        
        selectBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleImageSelection(imageData.id);
        });
        
        viewBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openImageViewer(imageData);
        });
        
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openImageEditor(imageData);
        });
        
        card.addEventListener('click', () => {
            if (!this.selectedImages.has(imageData.id)) {
                this.openImageViewer(imageData);
            }
        });
    }

    // Search and filtering
    initializeSearch() {
        const searchInput = document.getElementById('searchInput');
        const tagFilter = document.getElementById('tagFilter');
        const sortSelect = document.getElementById('sortSelect');
        
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => {
                this.searchTerm = searchInput.value.toLowerCase();
                this.filterImages();
            }, 300));
        }
        
        if (tagFilter) {
            tagFilter.addEventListener('change', () => {
                this.filterTag = tagFilter.value;
                this.filterImages();
            });
        }
        
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                this.sortBy = sortSelect.value;
                this.sortImages();
            });
        }
    }

    filterImages() {
        const imageCards = document.querySelectorAll('.image-card');
        
        imageCards.forEach(card => {
            const imageName = card.querySelector('.image-name').textContent.toLowerCase();
            const imageTags = card.dataset.tags || '';
            const matchesSearch = !this.searchTerm || imageName.includes(this.searchTerm) || imageTags.includes(this.searchTerm);
            const matchesFilter = this.filterTag === 'all' || imageTags.includes(this.filterTag);
            
            if (matchesSearch && matchesFilter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    sortImages() {
        const gallery = document.getElementById('imageGallery');
        if (!gallery) return;
        
        const cards = Array.from(gallery.querySelectorAll('.image-card'));
        
        cards.sort((a, b) => {
            const imageIdA = a.dataset.imageId;
            const imageIdB = b.dataset.imageId;
            const imageA = this.uploadedImages.find(img => img.id === imageIdA);
            const imageB = this.uploadedImages.find(img => img.id === imageIdB);
            
            switch (this.sortBy) {
                case 'name':
                    return imageA.name.localeCompare(imageB.name);
                case 'size':
                    return imageB.size - imageA.size;
                case 'date':
                default:
                    return new Date(imageB.uploadDate) - new Date(imageA.uploadDate);
            }
        });
        
        cards.forEach(card => gallery.appendChild(card));
    }

    // Batch operations
    initializeBatchOperations() {
        const selectAllBtn = document.getElementById('selectAllBtn');
        const deselectAllBtn = document.getElementById('deselectAllBtn');
        const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
        const downloadSelectedBtn = document.getElementById('downloadSelectedBtn');
        
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => this.selectAllImages());
        }
        
        if (deselectAllBtn) {
            deselectAllBtn.addEventListener('click', () => this.deselectAllImages());
        }
        
        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener('click', () => this.deleteSelectedImages());
        }
        
        if (downloadSelectedBtn) {
            downloadSelectedBtn.addEventListener('click', () => this.downloadSelectedImages());
        }
    }

    toggleImageSelection(imageId) {
        const card = document.querySelector(`[data-image-id="${imageId}"]`);
        
        if (this.selectedImages.has(imageId)) {
            this.selectedImages.delete(imageId);
            card.classList.remove('selected');
        } else {
            this.selectedImages.add(imageId);
            card.classList.add('selected');
        }
        
        this.updateSelectionCount();
    }

    selectAllImages() {
        const visibleCards = document.querySelectorAll('.image-card:not([style*="display: none"])');
        visibleCards.forEach(card => {
            const imageId = card.dataset.imageId;
            this.selectedImages.add(imageId);
            card.classList.add('selected');
        });
        this.updateSelectionCount();
    }

    deselectAllImages() {
        this.selectedImages.clear();
        document.querySelectorAll('.image-card').forEach(card => {
            card.classList.remove('selected');
        });
        this.updateSelectionCount();
    }

    updateSelectionCount() {
        const countElement = document.getElementById('selectionCount');
        if (countElement) {
            countElement.textContent = this.selectedImages.size;
        }
        
        const batchToolbar = document.getElementById('batchToolbar');
        if (batchToolbar) {
            batchToolbar.style.display = this.selectedImages.size > 0 ? 'flex' : 'none';
        }
    }

    async deleteSelectedImages() {
        if (this.selectedImages.size === 0) return;
        
        const confirmed = confirm(`Delete ${this.selectedImages.size} selected image(s)?`);
        if (!confirmed) return;
        
        this.selectedImages.forEach(imageId => {
            this.deleteImage(imageId);
        });
        
        this.selectedImages.clear();
        this.updateSelectionCount();
        this.showNotification('Images deleted successfully', 'success');
    }

    deleteImage(imageId) {
        const imageIndex = this.uploadedImages.findIndex(img => img.id === imageId);
        if (imageIndex !== -1) {
            const imageData = this.uploadedImages[imageIndex];
            URL.revokeObjectURL(imageData.url);
            URL.revokeObjectURL(imageData.thumbnail);
            
            this.uploadedImages.splice(imageIndex, 1);
            
            const card = document.querySelector(`[data-image-id="${imageId}"]`);
            if (card) {
                card.remove();
            }
        }
        
        this.saveToStorage();
        this.updateStatistics();
    }

    // Image viewer
    openImageViewer(imageData) {
        const modal = this.createImageViewerModal(imageData);
        document.body.appendChild(modal);
        
        // Animate modal appearance
        if (typeof anime !== 'undefined') {
            anime({
                targets: modal,
                opacity: [0, 1],
                duration: 300,
                easing: 'easeOutQuad'
            });
            
            anime({
                targets: modal.querySelector('.viewer-content'),
                scale: [0.8, 1],
                duration: 400,
                easing: 'easeOutElastic(1, .8)'
            });
        }
        
        document.body.style.overflow = 'hidden';
    }

    createImageViewerModal(imageData) {
        const modal = document.createElement('div');
        modal.className = 'image-viewer-modal';
        modal.innerHTML = `
            <div class="viewer-backdrop"></div>
            <div class="viewer-content">
                <button class="btn-close" title="Close">&times;</button>
                <button class="btn-prev" title="Previous">&#8249;</button>
                <button class="btn-next" title="Next">&#8250;</button>
                <div class="viewer-image">
                    <img src="${imageData.url}" alt="${imageData.name}">
                </div>
                <div class="viewer-info">
                    <h3>${imageData.name}</h3>
                    <div class="image-details">
                        <p><strong>Size:</strong> ${this.formatFileSize(imageData.size)}</p>
                        <p><strong>Type:</strong> ${imageData.type}</p>
                        <p><strong>Uploaded:</strong> ${this.formatDate(imageData.uploadDate)}</p>
                    </div>
                </div>
            </div>
        `;
        
        const closeBtn = modal.querySelector('.btn-close');
        const backdrop = modal.querySelector('.viewer-backdrop');
        
        closeBtn.addEventListener('click', () => this.closeImageViewer(modal));
        backdrop.addEventListener('click', () => this.closeImageViewer(modal));
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeImageViewer(modal);
            }
        });
        
        return modal;
    }

    closeImageViewer(modal) {
        if (typeof anime !== 'undefined') {
            anime({
                targets: modal,
                opacity: [1, 0],
                duration: 200,
                easing: 'easeInQuad',
                complete: () => {
                    modal.remove();
                    document.body.style.overflow = '';
                }
            });
        } else {
            modal.remove();
            document.body.style.overflow = '';
        }
    }

    // Statistics and analytics
    updateStatistics() {
        const totalImages = document.getElementById('totalImages');
        const totalStorage = document.getElementById('totalStorage');
        const recentUploads = document.getElementById('recentUploads');
        
        if (totalImages) {
            totalImages.textContent = this.uploadedImages.length;
        }
        
        if (totalStorage) {
            const totalSize = this.uploadedImages.reduce((sum, img) => sum + img.size, 0);
            totalStorage.textContent = this.formatFileSize(totalSize);
        }
        
        if (recentUploads) {
            const recentCount = this.uploadedImages.filter(img => {
                const uploadDate = new Date(img.uploadDate);
                const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                return uploadDate > dayAgo;
            }).length;
            recentUploads.textContent = recentCount;
        }
    }

    // Utility functions
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Notification system
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate notification
        if (typeof anime !== 'undefined') {
            anime({
                targets: notification,
                translateX: [300, 0],
                opacity: [0, 1],
                duration: 300,
                easing: 'easeOutQuad'
            });
            
            setTimeout(() => {
                anime({
                    targets: notification,
                    translateX: [0, 300],
                    opacity: [1, 0],
                    duration: 300,
                    easing: 'easeInQuad',
                    complete: () => notification.remove()
                });
            }, 3000);
        } else {
            setTimeout(() => notification.remove(), 3000);
        }
    }

    // Local storage management
    saveToStorage() {
        localStorage.setItem('uploadedImages', JSON.stringify(this.uploadedImages));
        localStorage.setItem('userPreferences', JSON.stringify(this.userPreferences));
    }

    loadUserPreferences() {
        if (this.userPreferences.theme) {
            document.body.classList.add(`theme-${this.userPreferences.theme}`);
        }
    }

    // Keyboard shortcuts
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'a':
                    e.preventDefault();
                    this.selectAllImages();
                    break;
                case 'd':
                    e.preventDefault();
                    this.deselectAllImages();
                    break;
                case 'Delete':
                    this.deleteSelectedImages();
                    break;
            }
        }
    }

    // Initialize animations
    initializeAnimations() {
        if (typeof anime === 'undefined') return;
        
        // Animate page elements on load
        anime({
            targets: '.fade-in',
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 800,
            delay: anime.stagger(100),
            easing: 'easeOutQuad'
        });
        
        // Animate upload zone
        anime({
            targets: '#uploadZone',
            scale: [0.95, 1],
            opacity: [0, 1],
            duration: 600,
            delay: 200,
            easing: 'easeOutElastic(1, .8)'
        });
    }

    // Navigation handling
    initializeNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPage) {
                link.classList.add('active');
            }
            
            link.addEventListener('click', (e) => {
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    // Initialize view controls
    initializeViewControls() {
        const gridViewBtn = document.getElementById('gridViewBtn');
        const listViewBtn = document.getElementById('listViewBtn');
        const masonryViewBtn = document.getElementById('masonryViewBtn');
        
        if (gridViewBtn) {
            gridViewBtn.addEventListener('click', () => this.setView('grid'));
        }
        
        if (listViewBtn) {
            listViewBtn.addEventListener('click', () => this.setView('list'));
        }
        
        if (masonryViewBtn) {
            masonryViewBtn.addEventListener('click', () => this.setView('masonry'));
        }
    }

    setView(viewType) {
        this.currentView = viewType;
        const gallery = document.getElementById('imageGallery');
        
        if (gallery) {
            gallery.className = `gallery gallery-${viewType}`;
        }
        
        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.getElementById(`${viewType}ViewBtn`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        this.userPreferences.viewType = viewType;
        this.saveToStorage();
    }

    // Initialize application
    init() {
        this.loadGallery();
        this.updateStatistics();
        
        // Set initial view from preferences
        if (this.userPreferences.viewType) {
            this.setView(this.userPreferences.viewType);
        }
        
        console.log('Image Manager initialized successfully');
    }

    // Load existing gallery
    loadGallery() {
        const gallery = document.getElementById('imageGallery');
        if (!gallery || this.uploadedImages.length === 0) return;
        
        gallery.innerHTML = '';
        this.uploadedImages.forEach(imageData => {
            this.displayImage(imageData);
        });
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.imageManager = new ImageManager();
    window.imageManager.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ImageManager;
}