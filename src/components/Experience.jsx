import experiences from "./experienceData"

function Experience() {
    return(
        <div className="mt-24">
            <div className="max-w-2xl mx-auto px-8">
                <h2><span className="font-bold text-sm">Experience</span></h2>
                <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-6 px-2 sm:grid-cols-[1fr_2fr_auto] sm:gap-x-8 sm:gap-y-0">
                    {experiences.map((exp) => (
                        <div
                            key={exp.org}
                            className="col-span-2 grid grid-cols-subgrid items-start gap-y-3 sm:col-span-3 sm:items-center sm:gap-y-4 sm:py-2"
                        >
                            {exp.roles.map((role, i) => {
                                const isPast = i > 0
                                return (
                                    <div key={`${role.title}-${role.period}`} className="contents">
                                        <span className={`text-sm font-semibold text-(--muted) ${i === 0 ? "col-span-2 -mb-1 sm:col-span-1 sm:mb-0" : "hidden sm:block"}`}>
                                            {i === 0 ? exp.org : null}
                                        </span>
                                        <div className="flex min-w-0 flex-col">
                                            {role.projects?.length > 0 && (
                                                <span className={`text-sm font-semibold ${isPast ? "opacity-40" : ""}`}>
                                                    {role.projects.join(", ")}
                                                </span>
                                            )}
                                            <span className={`text-sm font-semibold text-(--muted) ${isPast ? "opacity-40" : ""}`}>
                                                {role.title}
                                            </span>
                                        </div>
                                        <span className={`text-sm text-(--muted) text-right whitespace-nowrap ${isPast ? "font-medium opacity-60" : "font-semibold"}`}>
                                            {role.period}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
export default Experience
