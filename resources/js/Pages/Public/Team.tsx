import { Users } from 'lucide-react';
import { PageHeader } from '@/Components/public/PageHeader';
import { EmptyState } from '@/Components/ui/Misc';
import { SocialIcon } from '@/Components/public/SocialIcon';
import { initials } from '@/Utils';

interface Member {
    id: number;
    name: string;
    alias: string | null;
    position: string;
    bio: string | null;
    photo_url: string | null;
    linkedin_url: string | null;
}

function MemberCard({ member, large }: { member: Member; large?: boolean }) {
    return (
        <article className="flex h-full flex-col items-center rounded-[var(--radius-card)] border border-line bg-white p-5 text-center shadow-card">
            <div className={large ? 'size-32' : 'size-24'}>
                {member.photo_url ? (
                    <img src={member.photo_url} alt={member.name} className="size-full rounded-full object-cover" loading="lazy" />
                ) : (
                    <div className="flex size-full items-center justify-center rounded-full bg-forest-100 font-heading text-2xl font-extrabold text-forest-800" aria-hidden>
                        {initials(member.name)}
                    </div>
                )}
            </div>
            <h3 className="mt-4 text-lg font-bold">{member.name}</h3>
            {member.alias && <p className="text-sm text-muted">also known as {member.alias}</p>}
            <p className="mt-1 font-semibold text-forest-700">{member.position}</p>
            {member.bio && <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>}
            {member.linkedin_url && (
                <a href={member.linkedin_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex size-11 items-center justify-center rounded-full text-forest-700 hover:bg-forest-50" aria-label={`${member.name} on LinkedIn`}>
                    <SocialIcon name="linkedin" className="size-5" />
                </a>
            )}
        </article>
    );
}

export default function Team({ leadership, operations }: { leadership: Member[]; operations: Member[] }) {
    return (
        <>
            <PageHeader title="Our team" intro="The people who source, check and deliver SANDARA Aung Co., Limited products." back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: 'Our team' }]} />
            <div className="container-page space-y-12 py-8 sm:py-12">
                {leadership.length === 0 && operations.length === 0 && <EmptyState icon={<Users />} title="Team profiles coming soon" />}
                {leadership.length > 0 && (
                    <section aria-labelledby="leadership-title">
                        <h2 id="leadership-title" className="mb-5 text-2xl font-extrabold">
                            Leadership
                        </h2>
                        <ul className="grid gap-4 sm:grid-cols-2 lg:max-w-3xl">
                            {leadership.map((m) => (
                                <li key={m.id}>
                                    <MemberCard member={m} large />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {operations.length > 0 && (
                    <section aria-labelledby="ops-title">
                        <h2 id="ops-title" className="mb-5 text-2xl font-extrabold">
                            Operations team
                        </h2>
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {operations.map((m) => (
                                <li key={m.id}>
                                    <MemberCard member={m} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}
