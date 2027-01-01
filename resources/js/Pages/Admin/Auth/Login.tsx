import { BrandMark } from '@/Components/public/Logo';
import { Head, useForm } from '@inertiajs/react';
import { LogIn } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Checkbox, Field, Input } from '@/Components/ui/Form';
import { Flash } from '@/Components/ui/Flash';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '', remember: false });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/login', { onFinish: () => reset('password') });
    };

    return (
        <main className="flex min-h-dvh items-center justify-center bg-forest-950 px-4 py-12">
            <Head>
                <title>Sign in | SANDARA Aung Co., Limited admin</title>
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <Flash />
            <div className="w-full max-w-md">
                <div className="mb-6 flex items-center justify-center gap-3">
                    <BrandMark className="size-12" />
                    <div>
                        <p className="font-heading text-xl font-extrabold text-white">SANDARA Aung Co., Limited</p>
                        <p className="text-sm text-forest-300">Website administration</p>
                    </div>
                </div>
                <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-6 shadow-raised sm:p-8" noValidate>
                    <h1 className="text-2xl font-extrabold">Sign in</h1>
                    <Field label="Email" error={errors.email} required>
                        {(a) => <Input {...a} type="email" autoComplete="username" autoFocus value={data.email} onChange={(e) => setData('email', e.target.value)} />}
                    </Field>
                    <Field label="Password" error={errors.password} required>
                        {(a) => <Input {...a} type="password" autoComplete="current-password" value={data.password} onChange={(e) => setData('password', e.target.value)} />}
                    </Field>
                    <Checkbox label="Keep me signed in on this device" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />
                    <Button type="submit" size="lg" full loading={processing} icon={<LogIn className="size-5" aria-hidden />}>
                        Sign in
                    </Button>
                    <p className="text-center text-sm text-muted">Forgotten your password? Ask a super admin to reset it.</p>
                </form>
            </div>
        </main>
    );
}
