import { authenticate } from '../shopify.server'
import { claimPetProfile } from '../services/petprofile.server'

export const action = async ({ request }) => {
    await authenticate.public.appProxy(request)

    if (request.method !== 'POST') {
        return Response.json({ error: 'Method not allowed' }, { status: 405 })
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { petProfileId, customerId } = body;

    if (!petProfileId || !customerId) {
        return Response.json({ error: 'Pet profile ID and customer ID are required' })
    }

    try {
        const profile = await claimPetProfile({ petProfileId, customerId })
        return Response.json({ profile }, { status: 200 })
    } catch (error) {
        console.error("Failed to claim pet profile:", error);
        return Response.json({ error: "Failed to claim pet profile" }, { status: 500 })
    }
}