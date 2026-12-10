const API_URL = "https://api.frankfurter.dev/v2";

export default class CurrencyService {
    // Retrieves the exchange rate between two currencies.
    // USD is the default source currency and ARS is the default target currency.
    async getExchangeRate(from = "USD", to = "ARS") {

        // Returns 1 when both currencies are the same, since no conversion is needed.
        if (from === to) return 1;

        // Sends an HTTP request to the API using the selected currency codes.
        const response = await fetch(
            `${API_URL}/rate/${from.toLowerCase()}/${to.toLowerCase()}`
        );

        // Checks whether the API request was successful.
        if (!response.ok) {
            throw new Error("Unable to retrieve exchange rate.");
        }

        // Converts the API response from JSON into a JavaScript object.
        const data = await response.json();

        // Returns the exchange rate received from the API.
        return data.rate;
    }
}
