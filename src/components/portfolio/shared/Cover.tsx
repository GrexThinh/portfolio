import type { Project } from "../data/content";
import "./Cover.css";

/** A project's picture: its screenshot, or a drawn module map for systems that cannot be shown. */
export function Cover({ project, alt = "", eager = false }: { project: Project; alt?: string; eager?: boolean }) {
  if (project.img)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={project.img} alt={alt} width={1600} height={1000} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} style={{ objectPosition: "0% 0%" }} />
    );
  return (
    <span className="cov" role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <span className="cov-flow">
        {project.flow.map((step, i) => (
          <span className="cov-step" key={step}>
            <i>{String(i + 1).padStart(2, "0")}</i>
            {step}
          </span>
        ))}
      </span>
    </span>
  );
}
