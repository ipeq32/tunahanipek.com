import { IGetBlog } from '@/types/blog';
import NotfoundComponent from '../_components/notfound';
import BlogCard from '@/components/blog/BlogCard';
import type { Locale } from '@/i18n/request';

type BlogFeatureProps = {
  data: IGetBlog[];
  locale: Locale;
};

export default function BlogsFeature({ data, locale }: BlogFeatureProps) {
  const publishedData = data.filter((blog) => blog.published);

  if (!publishedData.length) {
    return <NotfoundComponent locale={locale} />;
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {publishedData.map((blog, index) => (
        <BlogCard key={blog.id} blog={blog} priority={index === 0} />
      ))}
    </div>
  );
}
