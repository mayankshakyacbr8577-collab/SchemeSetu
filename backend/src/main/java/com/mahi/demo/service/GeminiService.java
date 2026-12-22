package com.mahi.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.google.genai.Client;
import com.google.genai.errors.ApiException;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.HttpOptions;

@Service
public class GeminiService {

    private final Client client;
    private final String model;

    public GeminiService(
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.api.model:gemini-3.5-flash-lite}") String model) {

        this.model = model;

        if (apiKey == null || apiKey.isBlank()) {
            this.client = null;
        } else {
            this.client = Client.builder()
                    .apiKey(apiKey.trim())
                    .httpOptions(
                            HttpOptions.builder()
                                    .timeout(120_000)
                                    .build())
                    .build();
        }
    }

    public String generateAnswer(String question, String context) {

        if (client == null) {
            throw new IllegalStateException(
                    "Gemini API key is not configured. "
                    + "Set the GOOGLE_API_KEY environment variable "
                    + "and restart the backend.");
        }

        String prompt = """
                You are an assistant for Indian government schemes.

                Follow the instructions in the question carefully.
                Use the supplied context as supporting information.
                Do not invent government scheme rules or facts.

                Question and instructions:
                %s

                Context and relevant information:
                %s
                """.formatted(question, context);

        GenerateContentResponse response;
        try {
            response = client.models.generateContent(
                    model,
                    prompt,
                    null);
        } catch (ApiException e) {
            throw new IllegalStateException(mapApiError(e));
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Gemini request failed: "
                    + safeMessage(e));
        }

        String text = response != null ? response.text() : null;

        if (text == null || text.isBlank()) {
            throw new IllegalStateException(
                    "Gemini returned an empty response.");
        }

        return text.trim();
    }

    private String mapApiError(ApiException e) {
        int code = e.code();
        String detail = e.getMessage() != null ? e.getMessage() : "";
        if (code == 401 || code == 403
                || detail.contains("API_KEY_INVALID")
                || detail.contains("API key not valid")) {
            return "Gemini API key is invalid or not authorized "
                    + "(HTTP " + code + "). Check GOOGLE_API_KEY.";
        }
        if (code == 429) {
            return "Gemini rate limit reached. "
                    + "Please wait a moment and try again.";
        }
        if (code == 404) {
            return "Gemini model '" + model
                    + "' is unavailable (HTTP 404). "
                    + "Check the GEMINI_MODEL setting.";
        }
        return "Gemini request failed (HTTP " + code + "): "
                + safeMessage(e);
    }

    private String safeMessage(Exception e) {
        String msg = e.getMessage();
        if (msg == null || msg.isBlank()) {
            return e.getClass().getSimpleName();
        }
        return msg.length() > 300 ? msg.substring(0, 300) : msg;
    }
}
