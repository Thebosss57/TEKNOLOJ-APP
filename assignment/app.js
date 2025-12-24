const STUDENT_ID = '1246706032';
const appBar = document.getElementById('appBar');
const appBarTitle = document.getElementById('appBarTitle');
const appBarSearch = document.getElementById('appBarSearch');
const views = document.querySelectorAll('.view');
const resultText = document.getElementById('resultText');
const calcForm = document.getElementById('calcForm');
const calcResult = document.getElementById('calcResult');
const transferButton = document.getElementById('transferButton');
const shoppingListContainer = document.getElementById('shoppingList');
const searchInput = appBarSearch;

const TITLES = {
    homeView: STUDENT_ID,
    calculatorView: 'Hesap Makinesi',
    resultsView: 'Sonu\u00e7lar',
    shoppingView: 'Al\u0131nacaklar Listesi'
};

let lastResult = null;

class Alinacak {
    constructor(name, quantity, note) {
        this.name = name;
        this.quantity = quantity;
        this.note = note;
    }
}

const items = [
    new Alinacak('Defter', '3 adet', '\u00c7izgili A4'),
    new Alinacak('Kalem', '5 adet', '0.7 mm'),
    new Alinacak('USB Bellek', '1 adet', '32 GB'),
    new Alinacak('Telefon K\u0131l\u0131f\u0131', '1 adet', 'Siyah silikon'),
    new Alinacak('Kulakl\u0131k', '1 adet', 'Bluetooth')
];

function renderShoppingList(filter = '') {
    shoppingListContainer.innerHTML = '';
    const filtered = items.filter(item =>
        item.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (!filtered.length) {
        shoppingListContainer.innerHTML = '<p>Araman\u0131za uygun kay\u0131t yok.</p>';
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'shopping-card';
        card.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <div>${item.note}</div>
            </div>
            <span>${item.quantity}</span>
        `;
        shoppingListContainer.appendChild(card);
    });
}

function showView(id) {
    views.forEach(view => {
        const isActive = view.id === id;
        view.classList.toggle('active', isActive);
        view.setAttribute('aria-hidden', !isActive);
    });
    appBarTitle.textContent = TITLES[id];

    if (id === 'shoppingView') {
        appBarSearch.style.display = 'block';
    } else {
        appBarSearch.style.display = 'none';
        appBarSearch.value = '';
        if (id !== 'shoppingView') {
            renderShoppingList('');
        }
    }
}

function calculate(num1, num2, operator) {
    switch (operator) {
        case 'add':
            return num1 + num2;
        case 'subtract':
            return num1 - num2;
        case 'multiply':
            return num1 * num2;
        case 'divide':
            if (num2 === 0) {
                throw new Error('Bir say\u0131y\u0131 0\'a b\u00f6lemezsiniz.');
            }
            return num1 / num2;
        default:
            return NaN;
    }
}

calcForm.addEventListener('submit', event => {
    event.preventDefault();
    const first = Number(document.getElementById('firstNumber').value);
    const second = Number(document.getElementById('secondNumber').value);
    const operator = document.getElementById('operator').value;

    try {
        const result = calculate(first, second, operator);
        lastResult = result;
        calcResult.textContent = `Sonu\u00e7: ${result}`;
        transferButton.disabled = false;
    } catch (error) {
        calcResult.textContent = error.message;
        transferButton.disabled = true;
        lastResult = null;
    }
});

transferButton.addEventListener('click', () => {
    if (lastResult === null) {
        return;
    }
    resultText.textContent = `Hesaplanan de\u011fer: ${lastResult}`;
    showView('resultsView');
});

searchInput.addEventListener('input', event => {
    renderShoppingList(event.target.value);
});

function initNavigation() {
    document.body.addEventListener('click', event => {
        const target = event.target.closest('[data-target]');
        const action = event.target.closest('[data-action]');

        if (action?.dataset.action === 'exit') {
            alert('Uygulamadan \u00e7\u0131k\u0131\u015f yap\u0131l\u0131yor.');
            return;
        }

        if (!target) return;

        const viewId = target.dataset.target;
        showView(viewId);
    });
}

renderShoppingList();
initNavigation();
showView('homeView');
