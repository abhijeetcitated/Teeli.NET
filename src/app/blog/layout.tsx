import { MainHeader, MainFooter } from '@/components/landing/SiteChrome';
import { getAllBlogPosts } from '@/lib/blog';
import { presentation, topics } from '@/components/blog/journal';
import JournalNavigation from '@/components/blog/JournalNavigation';
import '@/components/landing/landing.css';
import './journal.css';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  const posts = getAllBlogPosts().map((post) => {
    const { topic, format, picture } = presentation(post);
    return { title: post.title, href: '/blog/' + post.slug, group: topics[topic] + ' · ' + format, picture };
  });
  return (
    <>
      <JournalNavigation posts={posts}>
        <MainHeader blog />
      </JournalNavigation>
      <main id="main" className="journal">
        {children}
      </main>
      <div className="teeliV4">
        <MainFooter blog />
      </div>
    </>
  );
}
