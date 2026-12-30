export function VideoPlayerCard({ video }) {
  return <div className="video-card overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm"><div className="video-frame relative aspect-video w-full"><iframe src={video.embedUrl} title={video.title} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div></div>
}
