// Default credentials
const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "admin123";

// Load data from localStorage
let libraryData = JSON.parse(localStorage.getItem("libraryData")) || {
    books: [],
    borrowed: [],
    history: []
};

let currentEditIndex = null;
let currentSearchTerm = "";
let currentSortBy = "title";

function saveData() {
    localStorage.setItem("libraryData", JSON.stringify(libraryData));
    updateStats();
}

function updateStats() {
    const totalBooks = libraryData.books.length;
    const availableBooks = libraryData.books.filter(b => b.available).length;
    const borrowedCount = libraryData.borrowed.length;
    
    const totalEl = document.getElementById("totalBooks");
    const availableEl = document.getElementById("availableBooks");
    const borrowedCountEl = document.getElementById("borrowedBooksCount");
    
    if (totalEl) totalEl.innerText = totalBooks;
    if (availableEl) availableEl.innerText = availableBooks;
    if (borrowedCountEl) borrowedCountEl.innerText = borrowedCount;
}

function showMessage(elementId, message, isError = false) {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.innerHTML = message;
    element.style.color = isError ? "#cc0000" : "green";
    setTimeout(() => {
        if (element) element.innerHTML = "";
    }, 3000);
}

// LOGIN FUNCTION
function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const loginMsg = document.getElementById('loginMsg');
    const loginBtn = document.getElementById('loginBtn');
    const spinner = document.getElementById('loadingSpinner');
    
    if (username === DEFAULT_USERNAME && password === DEFAULT_PASSWORD) {
        loginBtn.style.display = "none";
        spinner.style.display = "block";
        loginMsg.style.color = "green";
        loginMsg.innerHTML = "✅ Login successful! Redirecting...";
        
        localStorage.setItem("isLoggedIn", "true");
        
        setTimeout(() => {
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('mainSystem').style.display = 'block';
            loadSavedLogo();
            setupLogoUpload();
            showSection('add');
            updateStats();
            loginBtn.style.display = "block";
            spinner.style.display = "none";
        }, 1000);
    } else {
        showMessage("loginMsg", "❌ Invalid username or password!", true);
        document.getElementById('password').value = '';
    }
}

function logout() {
    localStorage.removeItem("isLoggedIn");
    document.getElementById('mainSystem').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginMsg').innerHTML = '';
}

function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainSystem').style.display = 'block';
        loadSavedLogo();
        setupLogoUpload();
        showSection('add');
        updateStats();
    } else {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainSystem').style.display = 'none';
    }
}

function loadSavedLogo() {
    const savedLogo = localStorage.getItem("schoolLogo");
    if (savedLogo) {
        const logoImg = document.getElementById("schoolLogo");
        const placeholder = document.getElementById("logoPlaceholder");
        if (logoImg && placeholder) {
            logoImg.src = savedLogo;
            logoImg.style.display = "block";
            placeholder.style.display = "none";
        }
        const logoImgLogin = document.getElementById("schoolLogoLogin");
        const placeholderLogin = document.getElementById("logoPlaceholderLogin");
        if (logoImgLogin && placeholderLogin) {
            logoImgLogin.src = savedLogo;
            logoImgLogin.style.display = "block";
            placeholderLogin.style.display = "none";
        }
    }
}

function setupLogoUpload() {
    const logoArea = document.getElementById("logoArea");
    if (logoArea) {
        logoArea.style.cursor = "pointer";
        logoArea.title = "Click to upload school logo";
        logoArea.addEventListener("click", () => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const logoImg = document.getElementById("schoolLogo");
                        const placeholder = document.getElementById("logoPlaceholder");
                        logoImg.src = event.target.result;
                        logoImg.style.display = "block";
                        placeholder.style.display = "none";
                        const logoImgLogin = document.getElementById("schoolLogoLogin");
                        const placeholderLogin = document.getElementById("logoPlaceholderLogin");
                        if (logoImgLogin && placeholderLogin) {
                            logoImgLogin.src = event.target.result;
                            logoImgLogin.style.display = "block";
                            placeholderLogin.style.display = "none";
                        }
                        localStorage.setItem("schoolLogo", event.target.result);
                        showMessage("addMsg", "✅ Logo uploaded successfully!");
                    };
                    reader.readAsDataURL(file);
                }
            };
            input.click();
        });
    }
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    const section = document.getElementById(sectionId);
    if (section) section.style.display = 'block';
    
    if (sectionId === 'catalog') {
        currentSearchTerm = "";
        const searchInput = document.getElementById("searchInput");
        if (searchInput) searchInput.value = "";
        displayCatalog();
    }
    if (sectionId === 'borrowed') displayBorrowed();
    if (sectionId === 'history') displayHistory();
    updateStats();
}

function addBook() {
    let category = document.getElementById('category').value;
    let title = document.getElementById('title').value.trim();
    let author = document.getElementById('author').value.trim();
    let bookcode = document.getElementById('bookcode').value.trim();
    
    if (!category || !title || !author || !bookcode) {
        showMessage("addMsg", "❌ All fields required (including category)!", true);
        return;
    }
    
    if (libraryData.books.some(book => book.bookcode === bookcode)) {
        showMessage("addMsg", "❌ Book Code already exists!", true);
        return;
    }
    
    libraryData.books.push({
        category: category,
        title: title,
        author: author,
        bookcode: bookcode,
        available: true
    });
    
    saveData();
    showMessage("addMsg", "✅ Book added successfully!");
    document.getElementById('category').value = '';
    document.getElementById('title').value = '';
    document.getElementById('author').value = '';
    document.getElementById('bookcode').value = '';
}

function getCategoryClass(category) {
    const map = { '01': 'category-01', '02': 'category-02', '03': 'category-03', '04': 'category-04', '99': 'category-99' };
    return map[category] || 'category-99';
}

function getCategoryName(category) {
    const map = { '01': 'Fiction', '02': 'Non-Fiction', '03': 'Textbook', '04': 'Research/Thesis', '99': 'Additional' };
    return map[category] || 'Additional';
}

function searchBooks() {
    currentSearchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
    displayCatalog();
}

function clearSearch() {
    currentSearchTerm = "";
    document.getElementById('searchInput').value = "";
    displayCatalog();
}

function sortBooks(criteria) {
    currentSortBy = criteria;
    displayCatalog();
}

function displayCatalog() {
    let filteredBooks = [...libraryData.books];
    
    if (currentSearchTerm) {
        filteredBooks = filteredBooks.filter(book => 
            book.title.toLowerCase().includes(currentSearchTerm) ||
            book.author.toLowerCase().includes(currentSearchTerm) ||
            book.bookcode.toLowerCase().includes(currentSearchTerm)
        );
    }
    
    filteredBooks.sort((a, b) => {
        if (currentSortBy === 'title') return a.title.localeCompare(b.title);
        if (currentSortBy === 'author') return a.author.localeCompare(b.author);
        if (currentSortBy === 'category') return a.category.localeCompare(b.category);
        return 0;
    });
    
    let catalogDiv = document.getElementById('catalogList');
    if (!catalogDiv) return;
    
    if (filteredBooks.length === 0) {
        catalogDiv.innerHTML = "<p>No books found.</p>";
        return;
    }
    
    let html = '<div id="catalogMsg"></div>';
    filteredBooks.forEach((book) => {
        const originalIndex = libraryData.books.findIndex(b => b.bookcode === book.bookcode);
        let status = book.available ? "✅ Available" : "❌ Borrowed";
        let categoryClass = getCategoryClass(book.category);
        let categoryName = getCategoryName(book.category);
        
        html += `<div class="book-item ${categoryClass}">
                    <div class="book-info">
                        <strong>${escapeHtml(book.title)}</strong> by ${escapeHtml(book.author)}<br>
                        Book Code: ${escapeHtml(book.bookcode)} | Category: ${categoryName} | ${status}
                    </div>
                    <div class="book-actions">
                        <button class="edit-btn" onclick="editBook(${originalIndex})">✏️ Edit</button>
                        <button class="delete-btn" onclick="removeBook(${originalIndex})">🗑️ Remove</button>
                    </div>
                 </div>`;
    });
    catalogDiv.innerHTML = html;
}

function removeBook(index) {
    const book = libraryData.books[index];
    const isBorrowed = libraryData.borrowed.some(b => b.bookcode === book.bookcode);
    if (isBorrowed) {
        showMessage("catalogMsg", "❌ Cannot remove: Book is currently borrowed!", true);
        displayCatalog();
        return;
    }
    
    if (confirm(`Are you sure you want to remove "${book.title}"?`)) {
        libraryData.books.splice(index, 1);
        saveData();
        displayCatalog();
        showMessage("catalogMsg", "✅ Book removed successfully!");
    }
}

function editBook(index) {
    currentEditIndex = index;
    const book = libraryData.books[index];
    document.getElementById('editCategory').value = book.category;
    document.getElementById('editTitle').value = book.title;
    document.getElementById('editAuthor').value = book.author;
    document.getElementById('editBookCode').value = book.bookcode;
    document.getElementById('editModal').style.display = 'block';
}

function saveEditBook() {
    const newCategory = document.getElementById('editCategory').value;
    const newTitle = document.getElementById('editTitle').value.trim();
    const newAuthor = document.getElementById('editAuthor').value.trim();
    const newBookCode = document.getElementById('editBookCode').value.trim();
    
    if (!newCategory || !newTitle || !newAuthor || !newBookCode) {
        const editMsg = document.getElementById('editMsg');
        if (editMsg) {
            editMsg.innerHTML = "❌ All fields required!";
            editMsg.style.color = "#cc0000";
            setTimeout(() => { if (editMsg) editMsg.innerHTML = ""; }, 2000);
        }
        return;
    }
    
    const oldBookCode = libraryData.books[currentEditIndex].bookcode;
    if (newBookCode !== oldBookCode) {
        const codeExists = libraryData.books.some((book, idx) => idx !== currentEditIndex && book.bookcode === newBookCode);
        if (codeExists) {
            const editMsg = document.getElementById('editMsg');
            if (editMsg) {
                editMsg.innerHTML = "❌ Book Code already exists!";
                editMsg.style.color = "#cc0000";
                setTimeout(() => { if (editMsg) editMsg.innerHTML = ""; }, 2000);
            }
            return;
        }
        libraryData.borrowed.forEach(borrow => {
            if (borrow.bookcode === oldBookCode) {
                borrow.bookcode = newBookCode;
                borrow.title = newTitle;
            }
        });
    }
    
    libraryData.books[currentEditIndex] = {
        category: newCategory,
        title: newTitle,
        author: newAuthor,
        bookcode: newBookCode,
        available: libraryData.books[currentEditIndex].available
    };
    
    saveData();
    closeEditModal();
    displayCatalog();
    showMessage("catalogMsg", "✅ Book updated successfully!");
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditIndex = null;
    const editMsg = document.getElementById('editMsg');
    if (editMsg) editMsg.innerHTML = "";
}

// BORROW BOOK FUNCTION
function borrowBook() {
    let bookcode = document.getElementById('borrowBookCode').value.trim();
    let borrower = document.getElementById('borrowerName').value.trim();
    
    if (!bookcode || !borrower) {
        showMessage("borrowMsg", "❌ Book Code and borrower name required!", true);
        return;
    }
    
    let book = libraryData.books.find(b => b.bookcode === bookcode);
    if (!book) {
        showMessage("borrowMsg", "❌ Book not found!", true);
        return;
    }
    if (!book.available) {
        showMessage("borrowMsg", "❌ Book already borrowed!", true);
        return;
    }
    
    let borrowDate = new Date();
    let dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);
    let borrowDateStr = borrowDate.toISOString().split('T')[0];
    let dueDateStr = dueDate.toISOString().split('T')[0];
    
    book.available = false;
    libraryData.borrowed.push({
        bookcode: bookcode,
        title: book.title,
        author: book.author,
        borrower: borrower,
        borrowDate: borrowDateStr,
        dueDate: dueDateStr
    });
    
    saveData();
    showMessage("borrowMsg", `✅ Borrowed successfully! Return by: ${dueDateStr}`);
    document.getElementById('borrowBookCode').value = '';
    document.getElementById('borrowerName').value = '';
}

// RETURN BOOK FUNCTION - SIMPLIFIED AND GUARANTEED TO WORK
function returnBook() {
    console.log("Return button clicked!"); // This will show in browser console
    
    let bookcode = document.getElementById('returnBookCode').value.trim();
    
    if (!bookcode) {
        alert("Please enter a Book Code!");
        return;
    }
    
    // Find the borrowed record
    let borrowedIndex = -1;
    let borrowedRecord = null;
    
    for (let i = 0; i < libraryData.borrowed.length; i++) {
        if (libraryData.borrowed[i].bookcode === bookcode) {
            borrowedIndex = i;
            borrowedRecord = libraryData.borrowed[i];
            break;
        }
    }
    
    if (borrowedIndex === -1) {
        alert("This book is not currently borrowed!");
        return;
    }
    
    let returnDate = new Date().toISOString().split('T')[0];
    
    // Add to history
    libraryData.history.unshift({
        type: "RETURN",
        title: borrowedRecord.title,
        author: borrowedRecord.author,
        borrower: borrowedRecord.borrower,
        bookcode: borrowedRecord.bookcode,
        borrowDate: borrowedRecord.borrowDate,
        returnDate: returnDate,
        timestamp: new Date().toISOString()
    });
    
    // Mark book as available
    for (let i = 0; i < libraryData.books.length; i++) {
        if (libraryData.books[i].bookcode === bookcode) {
            libraryData.books[i].available = true;
            break;
        }
    }
    
    // Remove from borrowed list
    libraryData.borrowed.splice(borrowedIndex, 1);
    
    // Save all changes
    saveData();
    
    // Show success message
    showMessage("returnMsg", "✅ Book returned successfully! History updated.");
    
    // Clear input field
    document.getElementById('returnBookCode').value = '';
    
    // Refresh displays
    displayBorrowed();
    displayHistory();
    displayCatalog();
    updateStats();
    
    // Also show alert for confirmation
    alert("Book returned successfully!");
}

function displayBorrowed() {
    let borrowedDiv = document.getElementById('borrowedList');
    if (!borrowedDiv) return;
    
    if (libraryData.borrowed.length === 0) {
        borrowedDiv.innerHTML = "<p>No books currently borrowed.</p>";
        return;
    }
    
    let html = '';
    for (let i = 0; i < libraryData.borrowed.length; i++) {
        let borrow = libraryData.borrowed[i];
        html += `<div class="borrowed-item">
                    <strong>${escapeHtml(borrow.title)}</strong><br>
                    Borrowed by: ${escapeHtml(borrow.borrower)}<br>
                    Book Code: ${escapeHtml(borrow.bookcode)}<br>
                    Borrowed: ${borrow.borrowDate} | Due: ${borrow.dueDate}
                 </div>`;
    }
    borrowedDiv.innerHTML = html;
}

function displayHistory() {
    let historyDiv = document.getElementById('historyList');
    if (!historyDiv) return;
    
    if (libraryData.history.length === 0) {
        historyDiv.innerHTML = "<p>No borrowing history yet.</p>";
        return;
    }
    
    let html = '';
    for (let i = 0; i < libraryData.history.length; i++) {
        let record = libraryData.history[i];
        html += `<div class="history-item">
                    <strong>📖 ${escapeHtml(record.title)}</strong><br>
                    Borrower: ${escapeHtml(record.borrower)}<br>
                    Book Code: ${escapeHtml(record.bookcode)}<br>
                    Borrowed: ${record.borrowDate} | Returned: ${record.returnDate}
                 </div>`;
    }
    historyDiv.innerHTML = html;
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Close modal if user clicks outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) closeEditModal();
}

// Initialize
checkLoginStatus();