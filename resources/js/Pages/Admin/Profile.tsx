import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminHeader } from '@/Components/admin/ui';
import { Button } from '@/Components/ui/Button';
import { Field, Input } from '@/Components/ui/Form';
import { Card } from '@/Components/ui/Misc';
import { useShared } from '@/Hooks/useShared';

export default function Profile() {
    const { auth } = useShared();
    const profile = useForm({ name: auth.user?.name ?? '', email: auth.user?.email ?? '' });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });

    const saveProfile = (e: FormEvent) => {
        e.preventDefault();
        profile.patch('/admin/profile', { preserveScroll: true });
    };
    const savePassword = (e: FormEvent) => {
        e.preventDefault();
        password.put('/admin/profile/password', { preserveScroll: true, onSuccess: () => password.reset() });
    };

    return (
        <>
            <Head title="Your profile | SANDARA Aung Co., Limited admin" />
            <AdminHeader title="Your profile" description={`Signed in as ${auth.user?.roleLabel}.`} />
            <div className="grid max-w-3xl gap-6">
                <Card as="section" className="p-5 sm:p-6">
                    <form onSubmit={saveProfile} className="space-y-4" noValidate>
                        <h2 className="text-lg font-bold">Details</h2>
                        <Field label="Name" error={profile.errors.name} required>
                            {(a) => <Input {...a} autoComplete="name" value={profile.data.name} onChange={(e) => profile.setData('name', e.target.value)} />}
                        </Field>
                        <Field label="Email" error={profile.errors.email} required>
                            {(a) => <Input {...a} type="email" autoComplete="email" value={profile.data.email} onChange={(e) => profile.setData('email', e.target.value)} />}
                        </Field>
                        <Button type="submit" loading={profile.processing}>
                            Save details
                        </Button>
                    </form>
                </Card>
                <Card as="section" className="p-5 sm:p-6">
                    <form onSubmit={savePassword} className="space-y-4" noValidate>
                        <h2 className="text-lg font-bold">Change password</h2>
                        <Field label="Current password" error={password.errors.current_password} required>
                            {(a) => <Input {...a} type="password" autoComplete="current-password" value={password.data.current_password} onChange={(e) => password.setData('current_password', e.target.value)} />}
                        </Field>
                        <Field label="New password" error={password.errors.password} hint="At least 10 characters with letters and numbers." required>
                            {(a) => <Input {...a} type="password" autoComplete="new-password" value={password.data.password} onChange={(e) => password.setData('password', e.target.value)} />}
                        </Field>
                        <Field label="Confirm new password" required>
                            {(a) => <Input {...a} type="password" autoComplete="new-password" value={password.data.password_confirmation} onChange={(e) => password.setData('password_confirmation', e.target.value)} />}
                        </Field>
                        <Button type="submit" loading={password.processing}>
                            Change password
                        </Button>
                    </form>
                </Card>
            </div>
        </>
    );
}
