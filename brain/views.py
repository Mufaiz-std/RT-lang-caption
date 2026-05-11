from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json

# Placeholder for Gemini API integration
# from google import genai
# client = genai.Client(api_key="YOUR_API_KEY")

@csrf_exempt
def process_text(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            raw_text = data.get('text', '')

            if not raw_text:
                return JsonResponse({'error': 'No text provided'}, status=400)

            # --- LLM Integration Placeholder ---
            # You would use the Gemini API here with the following instructions:
            # "Rewrite the following text for a person who uses Indian Sign Language. 
            # Remove metaphors, use simple vocabulary, and short sentences."
            #
            # Example API call:
            # response = client.models.generate_content(
            #     model='gemini-2.5-flash',
            #     contents=f"Rewrite the following text for a person who uses Indian Sign Language. Remove metaphors, use simple vocabulary, and short sentences.\n\nText: {raw_text}"
            # )
            # simplified_text = response.text

            # --- Prototype Simulated Response ---
            # For demonstration, we'll hardcode the transformation of the example prompt
            if "precipitation" in raw_text.lower() and "congestion" in raw_text.lower():
                simplified_text = "The weather man says it will rain. Traffic will be bad."
            else:
                # Basic fallback if it's not the specific example phrase
                simplified_text = f"Simplified: {raw_text}"

            return JsonResponse({'simplified_text': simplified_text})
        
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
            
    return JsonResponse({'error': 'Only POST requests are allowed'}, status=405)
