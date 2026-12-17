import SignOutButton from "./SignOutButton";

export default function NoAccess({ email, noEatery }: { email: string; noEatery: boolean }) {
    return (
        <main className="mx-auto max-w-md space-y-4 p-6 text-center">
            <div className="text-5xl" aria-hidden>
                🔒
            </div>
            <h1 className="text-2xl font-bold">No access</h1>
            <p className="text-stone-700">
                {noEatery
                    ? "This website has no eatery set up yet."
                    : `The account ${email} is not an owner of this eatery.`}
            </p>
            <p className="text-sm text-stone-600">
                Ask the website admin to link your login to this eatery, or sign in with another account.
            </p>
            <SignOutButton className="btn btn-primary" />
        </main>
    );
}