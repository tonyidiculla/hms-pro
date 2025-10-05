import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { platform_id, action } = await req.json()

        if (!platform_id) {
            return new Response(
                JSON.stringify({ error: 'platform_id is required' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
            )
        }

        // Create Supabase client
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        let result

        switch (action) {
            case 'find_user':
                const { data: userData, error: userError } = await supabaseClient
                    .rpc('find_user_by_platform_id', { platform_id_param: platform_id })

                if (userError) throw userError
                result = { user: userData }
                break

            case 'get_roles':
                const { data: roleData, error: roleError } = await supabaseClient
                    .rpc('get_user_with_roles', { platform_id_param: platform_id })

                if (roleError) throw roleError
                result = { roles: roleData }
                break

            case 'health_check':
                const { data: healthData, error: healthError } = await supabaseClient
                    .rpc('get_master_data_health')

                if (healthError) throw healthError
                result = { health: healthData }
                break

            default:
                // Default to finding user
                const { data: defaultData, error: defaultError } = await supabaseClient
                    .rpc('find_user_by_platform_id', { platform_id_param: platform_id })

                if (defaultError) throw defaultError
                result = { user: defaultData }
        }

        return new Response(
            JSON.stringify({
                success: true,
                platform_id,
                action: action || 'find_user',
                data: result,
                timestamp: new Date().toISOString()
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        console.error('Error:', error)

        return new Response(
            JSON.stringify({
                error: error.message,
                success: false,
                timestamp: new Date().toISOString()
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
        )
    }
})