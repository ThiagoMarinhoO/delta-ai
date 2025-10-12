import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import { SidebarMenuButton } from '@/components/ui/sidebar';
import AppLayout from '@/layouts/app-layout';
import { User, type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Home',
        href: '/home',
    },
];

export default function Home() {
    const { auth } = usePage<{ auth: { user?: User } }>().props;

    return (
        <>
            <Head title="Home" />
            <header className="border-sidebar-border/50 bg-background sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
                <Button variant="ghost" size="lg" asChild>
                    <Link href="/" prefetch>
                        <AppLogo />
                    </Link>
                </Button>
                <div className="flex items-center gap-2">
                    {!auth.user ? (
                        <>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/login">Sign in</Link>
                            </Button>
                            <Button size="sm" asChild>
                                <Link href="/register">Sign up</Link>
                            </Button>
                        </>
                    ) : (
                        <Button variant="ghost" size="sm" asChild>
                            <Link href='/dashboard'>Dashboard</Link>
                        </Button>
                    )}
                </div>
            </header>
            <main>

            </main>
        </>
        // <AppLayout breadcrumbs={breadcrumbs}>
        //     <Head title="Home" />
        //     <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
        //         <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        //             <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
        //                 {/* <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" /> */}

        //             </div>
        //             <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
        //                 <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
        //             </div>
        //             <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
        //                 <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
        //             </div>
        //         </div>
        //         <div className="border-sidebar-border/70 dark:border-sidebar-border relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border md:min-h-min">
        //             <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
        //         </div>
        //     </div>
        // </AppLayout>
    );
}
