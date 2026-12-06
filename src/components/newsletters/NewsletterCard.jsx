import { Link } from "react-router-dom";
import { publicationPath } from "../../lib/publications.js";
import { motion } from "framer-motion";
import Tag from "../ui/Tag";
import { publicationDepartments as divisions } from "../../data/divisions";
import { trackGoal } from "../../lib/analytics.js";
import { webEditionFor } from "../../data/webEditions/index.js";

export default function NewsletterCard({ newsletter }) {
  const division = divisions.find((d) => d.id === newsletter.department);
  const edition = webEditionFor(newsletter.id);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="rounded-lg border border-ais-silver/30 hover:border-ais-ocean/30 hover:shadow-lg transition-shadow duration-300 bg-white p-6 h-full flex flex-col"
    >
      {/* Tags */}
      <div className="flex items-center gap-2 mb-3">
        {division && <Tag label={division.shortName} type={newsletter.department} />}
        {newsletter.issue ? <span className="text-xs text-ais-gray">Issue #{newsletter.issue}</span> : edition && <span className="text-xs text-ais-gray">{edition.issueLabel}</span>}
        {edition && <span className="text-xs text-ais-navy font-semibold">&middot; Web edition</span>}
        <span className="text-xs text-ais-gray">&middot; {newsletter.date}</span>
      </div>

      {/* Title & description */}
      <Link to={publicationPath("newsletters", newsletter.id)}>
        <h3 className="text-lg font-bold text-ais-navy mb-2 hover:text-ais-ocean transition-colors">
          {newsletter.title}
        </h3>
      </Link>
      <p className="text-sm text-ais-gray mb-4 line-clamp-3 flex-1">
        {newsletter.description}
      </p>

      <p className="text-xs text-ais-gray mb-4 mt-auto">{edition ? `${edition.readingMinutes} min read, interactive charts` : `${newsletter.pageCount} pages`}</p>

      {/* Actions */}
      <div className="flex gap-3">
        {edition ? (
          <Link
            to={publicationPath("newsletters", newsletter.id)}
            className="px-4 py-2 bg-ais-ocean text-white text-sm font-semibold rounded hover:bg-ais-ocean/80 transition-colors"
          >
            Read online
          </Link>
        ) : (
          <a
            href={newsletter.pdfPath}
            className="px-4 py-2 bg-ais-ocean text-white text-sm font-semibold rounded hover:bg-ais-ocean/80 transition-colors"
          >
            Read
          </a>
        )}
        {newsletter.pdfPath && (
          <a
            href={newsletter.downloadPath || newsletter.pdfPath}
            download
            onClick={() => trackGoal("publication_download", { publication_type: "newsletter", publication_id: newsletter.id })}
            className="px-4 py-2 border border-ais-ocean text-ais-ocean text-sm font-semibold rounded hover:bg-ais-ocean hover:text-white transition-colors"
          >
            Download
          </a>
        )}
      </div>
    </motion.div>
  );
}
