const API_URL = "https://api.frankfurter.dev/v2";

export default class CurrencyService {
    async getExchangeRate(from = "USD", to = "ARS") {
        if (from === to) return 1;

        const response = await fetch(
            `${API_URL}/rate/${from.toLowerCase()}/${to.toLowerCase()}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve exchange rate.");
        }

        const data = await response.json();

        return data.rate;
    }
}
