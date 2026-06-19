'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { User } from 'next-auth'

const page = () => {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [activeActions, setActiveActions] = useState<string[]>(['Temporarily closed'])
    const [discountPercent, setDiscountPercent] = useState('10')
    const [openingTime, setOpeningTime] = useState('09:00')
    const [closingTime, setClosingTime] = useState('21:00')
    const [noticeText, setNoticeText] = useState('')

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.isNewUser) {
            router.replace('/info')
        }
    }, [session, status, router])

    const user = session?.user as User | undefined

    const actions = useMemo(() => {
        const category = (user?.storeCategory || '').toLowerCase()

        const sharedActions = [
            {
                label: 'Temporarily closed',
                tone: 'bg-red-500 text-white hover:bg-red-600',
                description: 'Hide the outlet and show a closure status to travelers.',
            },
            {
                label: 'Discount active',
                tone: 'bg-amber-400 text-black hover:bg-amber-500',
                description: 'Publish a limited-time promo or sale.',
            },
        ]

        const categoryAction =
            category === 'food'
                ? {
                      label: 'New cuisines',
                      tone: 'bg-emerald-500 text-white hover:bg-emerald-600',
                      description: 'Announce a menu update or new food line.',
                  }
                : {
                      label: 'New collection',
                      tone: 'bg-emerald-500 text-white hover:bg-emerald-600',
                      description: 'Announce a new product drop or collection.',
                  }

        return [...sharedActions, categoryAction]
    }, [user?.storeCategory])

    if (status === 'loading') {
        return <div className="p-6">Loading...</div>
    }

    if (!session || !session.user) {
        return <div className="p-6">Please Login</div>
    }

    const toggleAction = (label: string) => {
        setActiveActions((current) =>
            current.includes(label)
                ? current.filter((item) => item !== label)
                : [...current, label],
        )
    }

    const selectedActionSummary = activeActions.length
        ? activeActions.join(', ')
        : 'No action selected yet'

    return (
        <div className="my-8 lg:mx-auto w-full max-w-6xl space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 lg:p-10">
            <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">PowerMind</p>
                <div className="space-y-3">
                    <h1 className="text-4xl font-black tracking-tight text-slate-950">
                        Dashboard
                    </h1>
                    <p className="max-w-2xl text-base leading-7 text-slate-600">
                        Welcome, {user?.username || user?.email}. Manage your store updates, discounts, timings, and notices here.
                    </p>
                </div>
            </div>

            <Separator />

            <div className="grid gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h2 className="text-lg font-semibold text-slate-950">Store details</h2>
                    <p className="mt-2 text-sm text-slate-600">
                        These details show the selected store and location.
                    </p>
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                        <p><span className="font-medium text-slate-950">Account:</span> {user?.username || user?.email || 'Not set'}</p>
                        <p><span className="font-medium text-slate-950">Airport country:</span> {user?.airportCountry || 'Not set'}</p>
                        <p><span className="font-medium text-slate-950">Airport state:</span> {user?.airportState || 'Not set'}</p>
                        <p><span className="font-medium text-slate-950">Airport:</span> {user?.airportName || 'Not set'}</p>
                        <p><span className="font-medium text-slate-950">Store category:</span> {user?.storeCategory || 'Not set'}</p>
                        <p><span className="font-medium text-slate-950">Store name:</span> {user?.storeName || 'Not set'}</p>
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-900 bg-slate-950 p-5 text-white shadow-lg">
                <h2 className="text-2xl font-semibold tracking-tight">Manage updates</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                    Select the actions you want to publish. You can combine multiple updates, set discount percentages, store hours, and add custom notes.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                    {actions.map((action) => (
                        <Button
                            key={action.label}
                            type="button"
                            className={`${activeActions.includes(action.label) ? action.tone : 'bg-white text-black hover:bg-gray-100'}`}
                            onClick={() => toggleAction(action.label)}
                        >
                            {action.label}
                        </Button>
                    ))}
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <label className="space-y-2 text-sm">
                        <span className="block font-medium text-slate-200">Discount %</span>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={discountPercent}
                            onChange={(event) => setDiscountPercent(event.target.value)}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-white outline-none ring-0 placeholder:text-slate-400 focus:border-white/40"
                            placeholder="Enter discount percent"
                        />
                    </label>

                    <label className="space-y-2 text-sm">
                        <span className="block font-medium text-slate-200">Opening time</span>
                        <input
                            type="time"
                            value={openingTime}
                            onChange={(event) => setOpeningTime(event.target.value)}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-white outline-none ring-0 focus:border-white/40"
                        />
                    </label>

                    <label className="space-y-2 text-sm">
                        <span className="block font-medium text-slate-200">Closing time</span>
                        <input
                            type="time"
                            value={closingTime}
                            onChange={(event) => setClosingTime(event.target.value)}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-white outline-none ring-0 focus:border-white/40"
                        />
                    </label>
                </div>

                <div className="mt-6">
                    <label className="space-y-2 text-sm">
                        <span className="block font-medium text-slate-200">Owner note / shop update</span>
                        <textarea
                            value={noticeText}
                            onChange={(event) => setNoticeText(event.target.value)}
                            rows={4}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-white outline-none ring-0 placeholder:text-slate-400 focus:border-white/40"
                            placeholder="Example: new winter collection arrives today, or pharmacy closes early on weekends"
                        />
                    </label>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-300">Selected actions</p>
                        <p className="mt-2 text-sm font-semibold text-white">{selectedActionSummary}</p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-300">Discount preview</p>
                        <p className="mt-2 text-sm font-semibold text-white">{discountPercent}% off</p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-300">Shop hours</p>
                        <p className="mt-2 text-sm font-semibold text-white">{openingTime} - {closingTime}</p>
                    </div>
                </div>

                <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-4">
                    <p className="text-sm text-slate-300">Notice preview</p>
                    <p className="mt-2 text-sm leading-6 text-slate-100">
                        {noticeText || 'No owner note added yet.'}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default page
