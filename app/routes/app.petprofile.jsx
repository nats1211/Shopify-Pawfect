import { useLoaderData, useNavigate } from 'react-router'
import { authenticate } from '../shopify.server'
import { getAllPetProfiles } from 'app/services/petprofile.server'

export const loader = async ({ request }) => {
    await authenticate.admin(request)
    const profiles = await getAllPetProfiles()
    return { profiles }
}

export default function PetProfile() {
    const { profiles } = useLoaderData();
    const navigate = useNavigate();

    return (
        <s-page heading="Pet Profiles">
            <s-section>
                {profiles.length === 0 ? (
                    <s-box padding='500'>
                        <s-text tone='subdued'>No quiz submission yet.</s-text>
                    </s-box>
                ) : (
                    <s-table>
                        <s-table-header-row>
                            <s-table-header>Pet Name</s-table-header>
                            <s-table-header>Type</s-table-header>
                            <s-table-header>Age Group</s-table-header>
                            <s-table-header>Size</s-table-header>
                            <s-table-header>Activity Level</s-table-header>
                            <s-table-header>Submitted</s-table-header>
                            <s-table-header></s-table-header>
                        </s-table-header-row>
                        <s-table-body>
                            {profiles.map((p) => (
                                <s-table-row key={p.id}>
                                    {console.log(p.petName)}
                                    <s-table-cell>{p.petName || "—"}</s-table-cell>
                                    <s-table-cell>{p.petType}</s-table-cell>
                                    <s-table-cell>{p.ageGroup}</s-table-cell>
                                    <s-table-cell>{p.size}</s-table-cell>
                                    <s-table-cell>{p.activityLevel}</s-table-cell>
                                    <s-table-cell>
                                        {new Date(p.createdAt).toLocaleDateString()}
                                    </s-table-cell>
                                    <s-table-cell>
                                        <s-button
                                            onClick={() => navigate(`/app/pet-profile-detail?id=${p.id}`)}
                                        >
                                            View
                                        </s-button>
                                    </s-table-cell>
                                </s-table-row>
                            ))}
                        </s-table-body>
                    </s-table>
                )}
            </s-section>
        </s-page>
    )
}   