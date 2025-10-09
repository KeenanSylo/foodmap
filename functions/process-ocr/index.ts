import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProcessOCRRequest {
  media_id: string;
  image_url: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Parse request body
    const { media_id, image_url }: ProcessOCRRequest = await req.json()

    if (!media_id || !image_url) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: media_id and image_url' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get environment variables
    const googleApiKey = Deno.env.get('GOOGLE_VISION_API_KEY')
    const serviceRoleKey = Deno.env.get('SERVICE_ROLE_KEY')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')

    if (!googleApiKey || !serviceRoleKey || !supabaseUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required environment variables' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create Supabase client with service role key
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Update media status to processing
    await supabase
      .from('media')
      .update({ status: 'processing' })
      .eq('id', media_id)

    // Create Google Vision API request
    const visionRequest = {
      requests: [
        {
          image: {
            source: {
              imageUri: image_url
            }
          },
          features: [
            {
              type: 'TEXT_DETECTION',
              maxResults: 1
            }
          ]
        }
      ]
    }

    // Call Google Vision API using API key
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${googleApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(visionRequest)
      }
    )

    if (!visionResponse.ok) {
      const errorText = await visionResponse.text()
      throw new Error(`Vision API error: ${visionResponse.status} - ${errorText}`)
    }

    const visionData = await visionResponse.json()
    
    // Extract text from response
    let extractedText = ''
    if (visionData.responses && visionData.responses[0] && visionData.responses[0].textAnnotations) {
      extractedText = visionData.responses[0].textAnnotations[0]?.description || ''
    }

    // Update media record with OCR text
    const { error: updateError } = await supabase
      .from('media')
      .update({ 
        ocr_text: extractedText,
        status: 'done'
      })
      .eq('id', media_id)

    if (updateError) {
      throw new Error(`Database update error: ${updateError.message}`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        media_id, 
        ocr_text: extractedText 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('OCR processing error:', error)
    
    // Update media status to error if we have media_id
    try {
      const body = await req.json()
      const { media_id } = body
      if (media_id) {
        const serviceRoleKey = Deno.env.get('SERVICE_ROLE_KEY')
        const supabaseUrl = Deno.env.get('SUPABASE_URL')
        if (serviceRoleKey && supabaseUrl) {
          const supabase = createClient(supabaseUrl, serviceRoleKey)
          await supabase
            .from('media')
            .update({ status: 'error' })
            .eq('id', media_id)
        }
      }
    } catch (updateError) {
      console.error('Failed to update error status:', updateError)
    }

    return new Response(
      JSON.stringify({ 
        error: 'OCR processing failed', 
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
