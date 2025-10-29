import { FC, useState } from 'react';

import { discoverSelector } from '@/api/discover';
import { useAppSelector } from '@/hooks';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useBoolean } from 'usehooks-ts';
import cssModuleClasses from '../Discover.module.scss';

import { Image as IItemImage } from '@/types/api/discover';
import { ModalShowImageView } from './ModalShowImage';

const DiscoverImage: FC = () => {
  const t = useTranslations('Discover');
  const { responseGetHomeData } = useAppSelector(discoverSelector);

  const isModalImage = useBoolean(false);
  const [itemImage, setItemImage] = useState<IItemImage>();

  const handleShowImage = (data: IItemImage) => {
    isModalImage.setTrue();
    setItemImage(data);
  };

  const handleCloseModal = () => {
    setItemImage(undefined);
    isModalImage.setFalse();
  };

  return (
    <div className={cssModuleClasses['discover-images']}>
      <div className="font-semibold text-xl mb-4">{t('text_trending_image')}</div>
      <div className={clsx(cssModuleClasses['item-images'], '')}>
        {responseGetHomeData &&
          responseGetHomeData.images.map((item) => {
            const [width, height] = item.ratio.split('x').map(Number);
            return (
              <div key={item.id} onClick={() => handleShowImage(item)}>
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={200}
                  height={200}
                  style={{ aspectRatio: `${width}/${height}` }}
                />
              </div>
            );
          })}
      </div>

      <ModalShowImageView open={isModalImage.value} onCancel={handleCloseModal} imageItem={itemImage} />
    </div>
  );
};

export default DiscoverImage;
