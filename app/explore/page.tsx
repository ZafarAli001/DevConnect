import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { ExploreContent } from '@/components/explore'

export default function ExplorePage() {
  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <div className="flex min-w-0 flex-1 justify-center gap-6">
          <ExploreContent />
          <RightSidebar />
        </div>
      </div>
    </div>
  )
}
