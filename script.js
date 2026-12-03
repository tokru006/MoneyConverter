const api = "https://api.frankfurter.dev"

const amountInput = document.getElementById('amount-input');
const convertButton = document.getElementById('convert-button');
const convertedAmount = document.getElementById('converted-amount-h');

const swapButton = document.getElementById('swap-button');

const firstCurrencySelect = document.getElementById('first-currency');
const secondCurrencySelect = document.getElementById('second-currency');

async function loadCurrencies() {
    try {
        //1. fetch currencies from api
        const response = await fetch(`${api}/v2/currencies`);
        const currencies = await response.json();

        //2. loop through all entries
        for (const currency of currencies) {
            //options for first dropdown menu
            const option1 = document.createElement('option');
            option1.value = currency.iso_code;                       //e.g. EUR
            option1.textContent = `${currency.iso_code} - ${currency.name}`;  //e.g. EUR - Euro
            firstCurrencySelect.appendChild(option1);

            //options for second dropdown menu
            const option2 = document.createElement('option');
            option2.value = currency.iso_code;                       //e.g. EUR
            option2.textContent = `${currency.iso_code} - ${currency.name}`;  //e.g. EUR - Euro
            secondCurrencySelect.appendChild(option2);
        }
        //standard values:
        firstCurrencySelect.value = 'EUR';
        secondCurrencySelect.value = 'USD';
    } catch (error) {
        console.error('Error while loading the currencies:', error);
    }
}

async function convertCurrency() {
    const amount = parseFloat(amountInput.value);

    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const base = firstCurrencySelect.value;
    const quote = secondCurrencySelect.value;

    const formatter = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: quote,
    });

    //if base and quote currency is equal
    if (base === quote) {
        convertedAmount.textContent = formatter.format(amount);
        return;
    }

    try {
        const res = await fetch(`${api}/v2/rate/${base.toLowerCase()}/${quote.toLowerCase()}`);

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.message || `Error ${res.status}`);
        }

        const data = await res.json();
        const total = amount * data.rate;

        convertedAmount.textContent = formatter.format(total);
    } catch  (error) {
        console.error("Converting error:", error);
        convertedAmount.textContent = "Not available";
    }
}

convertButton.addEventListener("click", convertCurrency);

function swapCurrencies() {
    const temp = firstCurrencySelect.value;
    firstCurrencySelect.value = secondCurrencySelect.value;
    secondCurrencySelect.value = temp;
    convertCurrency();
}

swapButton.addEventListener('click', () => {
    swapCurrencies();
});

loadCurrencies();