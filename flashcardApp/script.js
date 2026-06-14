let cards = [];
let currentIndex = 0;
let isEditing = false;
let editId = null;

const flashcard = document.getElementById('flashcard');
const frontText = document.getElementById('front-text');
const backText = document.getElementById('back-text');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const flipBtn = document.getElementById('flip-btn');
const progress = document.getElementById('progress');
const quizContainer = document.getElementById('quiz-container');
const emptyContainer = document.getElementById('empty-container');

const cardForm = document.getElementById('card-form');
const formFront = document.getElementById('form-front');
const formBack = document.getElementById('form-back');
const panelTitle = document.getElementById('panel-title');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

async function loadInitialData() {
    const localData = localStorage.getItem('flashcards');
    if (localData) {
        cards = JSON.parse(localData);
        initApp();
    } else {
        try {
            const response = await fetch('flashcards.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            cards = await response.json();
            initApp();
        } catch (error) {
            console.error("Error loading the default JSON file:", error);
            cards = [];
            initApp();
        }
    }
}

function initApp() {
    saveToStorage();
    updateUI();
}

function saveToStorage() {
    localStorage.setItem('flashcards', JSON.stringify(cards));
}

function updateUI() {
    if (cards.length === 0) {
        quizContainer.style.display = 'none';
        emptyContainer.style.display = 'block';
        return;
    }

    quizContainer.style.display = 'block';
    emptyContainer.style.display = 'none';

    if (currentIndex >= cards.length) currentIndex = cards.length - 1;
    if (currentIndex < 0) currentIndex = 0;

    const currentCard = cards[currentIndex];
    
    flashcard.classList.remove('flipped');
    flipBtn.textContent = "Show Answer";

    frontText.textContent = currentCard.front;
    backText.textContent = currentCard.back;

    progress.textContent = `${currentIndex + 1} / ${cards.length}`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === cards.length - 1;
}

function toggleFlip() {
    if (cards.length === 0) return;
    flashcard.classList.toggle('flipped');
    
    if (flashcard.classList.contains('flipped')) {
        flipBtn.textContent = "Show Question";
    } else {
        flipBtn.textContent = "Show Answer";
    }
}

function navigate(direction) {
    currentIndex += direction;
    updateUI();
}

function handleFormSubmit(e) {
    e.preventDefault();
    const frontValue = formFront.value.trim();
    const backValue = formBack.value.trim();

    if (!frontValue || !backValue) return;

    if (isEditing) {
        cards = cards.map(card => card.id === editId ? { ...card, front: frontValue, back: backValue } : card);
        isEditing = false;
        editId = null;
    } else {
        const newCard = {
            id: Date.now(),
            front: frontValue,
            back: backValue
        };
        cards.push(newCard);
        currentIndex = cards.length - 1;
    }

    saveToStorage();
    resetForm();
    updateUI();
}

function openEditMode() {
    if (cards.length === 0) return;
    const currentCard = cards[currentIndex];
    
    isEditing = true;
    editId = currentCard.id;
    
    formFront.value = currentCard.front;
    formBack.value = currentCard.back;
    
    panelTitle.textContent = "Edit Flashcard";
    saveBtn.textContent = "Update Card";
    cancelBtn.style.display = "inline-flex";
    
    formFront.focus();
}

function deleteCard() {
    if (cards.length === 0) return;
    
    if (confirm("Are you sure you want to delete this flashcard?")) {
        cards.splice(currentIndex, 1);
        
        if (currentIndex >= cards.length && cards.length > 0) {
            currentIndex = cards.length - 1;
        }
        
        saveToStorage();
        if (isEditing) resetForm();
        updateUI();
    }
}

function resetForm() {
    cardForm.reset();
    isEditing = false;
    editId = null;
    panelTitle.textContent = "Add New Flashcard";
    saveBtn.textContent = "Add Card";
    cancelBtn.style.display = "none";
}

loadInitialData();