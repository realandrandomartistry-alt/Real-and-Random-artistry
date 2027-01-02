import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AboutContent,
  AuditLogEntry,
  ContactContent,
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HOME_CONTENT,
  GALLERY_ITEMS,
  GalleryItem,
  HomeContent,
  PRODUCTS,
  Product,
  SERVICES,
  ServiceIcon,
  ServiceItem,
} from '../data/catalog';
import {
  AUTHORIZED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  HEX_COLOR_REGEX,
  PHONE_RAW_REGEX,
  clampText,
  getCategoryLabel,
  isOptionalSafeImageUrl,
  isSafeHttpsUrl,
  isSafeImageUrl,
  isValidId,
} from '../lib/validation';
import { deleteStudioImageIfManaged } from '../lib/imageUpload';
import { useAuth } from './AuthContext';

export interface SiteDataContextValue {
  products: Product[];
  productMap: Record<string, Product>;
  galleryItems: GalleryItem[];
  allGalleryItems: GalleryItem[];
  services: ServiceItem[];
  homeContent: HomeContent;
  aboutContent: AboutContent;
  contactContent: ContactContent;
  auditLogs: AuditLogEntry[];
  loading: boolean;
  hasLiveCatalog: boolean;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  initializeLiveCatalog: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'categoryLabel'>, isNew: boolean) => Promise<void>;
  deleteProduct: (product: Product) => Promise<void>;
  saveGalleryItem: (item: GalleryItem, isNew: boolean) => Promise<void>;
  deleteGalleryItem: (item: GalleryItem) => Promise<void>;
  swapGalleryOrder: (idA: string, idB: string) => Promise<void>;
  saveServiceItem: (service: ServiceItem, isNew: boolean) => Promise<void>;
  deleteServiceItem: (service: ServiceItem) => Promise<void>;
  saveHomeContent: (content: HomeContent) => Promise<void>;
  saveAboutContent: (content: AboutContent) => Promise<void>;
  saveContactContent: (content: ContactContent) => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

const DEFAULT_PRODUCTS_WITH_META: Product[] = PRODUCTS.map((p, idx) => ({
  ...p,
  available: true,
  featured: p.id === 'autumn-card',
  sortOrder: idx,
}));

const DEFAULT_GALLERY_WITH_META: GalleryItem[] = GALLERY_ITEMS.map((g, idx) => ({
  ...g,
  visible: true,
  featured: idx < 5,
  sortOrder: idx,
}));

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function assertAdminSession() {
  const current = auth.currentUser;
  const email = (current?.email ?? '').trim().toLowerCase();
  if (!current || email !== AUTHORIZED_ADMIN_EMAIL || current.emailVerified !== true) {
    throw new Error('Access Denied. You are not authorized to access this panel.');
  }
}

async function writeAuditLog(
  action: AuditLogEntry['action'],
  entityType: AuditLogEntry['entityType'],
  entityId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const logId = `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      action,
      entityType,
      entityId: clampText(entityId, 128),
      summary: clampText(summary, 240),
      actorUid: user.uid,
      actorEmail: user.email,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const { isAuthorizedAdmin } = useAuth();

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS_WITH_META);
  const [allGalleryItems, setAllGalleryItems] = useState<GalleryItem[]>(
    DEFAULT_GALLERY_WITH_META
  );
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [homeContent, setHomeContent] = useState<HomeContent>(DEFAULT_HOME_CONTENT);
  const [aboutContent, setAboutContent] = useState<AboutContent>(DEFAULT_ABOUT_CONTENT);
  const [contactContent, setContactContent] = useState<ContactContent>(
    DEFAULT_CONTACT_CONTENT
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLiveCatalog, setHasLiveCatalog] = useState(false);

  const refreshPublicData = useCallback(async () => {
    try {
      const [productsSnap, gallerySnap, servicesSnap, homeSnap, aboutSnap, contactSnap] =
        await Promise.all([
          getDocs(
            query(
              collection(db, 'products'),
              where('available', 'in', [true, false]),
              limit(100)
            )
          ),
          getDocs(
            query(collection(db, 'gallery'), where('visible', '==', true), limit(100))
          ),
          getDocs(
            query(collection(db, 'services'), where('sortOrder', '>=', 0), limit(50))
          ),
          getDoc(doc(db, 'siteContent', 'home')),
          getDoc(doc(db, 'siteContent', 'about')),
          getDoc(doc(db, 'siteContent', 'contact')),
        ]);

      const anyLive =
        !productsSnap.empty ||
        !gallerySnap.empty ||
        !servicesSnap.empty ||
        homeSnap.exists() ||
        aboutSnap.exists() ||
        contactSnap.exists();

      setHasLiveCatalog(anyLive);

      if (!productsSnap.empty) {
        const list = productsSnap.docs.map((d) => d.data() as Product);
        setProducts(sortByOrder(list));
      }
      if (!gallerySnap.empty) {
        const list = gallerySnap.docs.map((d) => d.data() as GalleryItem);
        setAllGalleryItems(sortByOrder(list));
      }
      if (!servicesSnap.empty) {
        const list = servicesSnap.docs.map((d) => d.data() as ServiceItem);
        setServices(sortByOrder(list));
      }
      if (homeSnap.exists()) {
        setHomeContent(homeSnap.data() as HomeContent);
      }
      if (aboutSnap.exists()) {
        setAboutContent(aboutSnap.data() as AboutContent);
      }
      if (contactSnap.exists()) {
        setContactContent(contactSnap.data() as ContactContent);
      }
    } catch {
      // Keep bundled defaults gracefully if offline or read is unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    try {
      const [productsSnap, gallerySnap, servicesSnap, homeSnap, aboutSnap, contactSnap, logsSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'products'), limit(100))),
          getDocs(query(collection(db, 'gallery'), limit(100))),
          getDocs(query(collection(db, 'services'), limit(50))),
          getDoc(doc(db, 'siteContent', 'home')),
          getDoc(doc(db, 'siteContent', 'about')),
          getDoc(doc(db, 'siteContent', 'contact')),
          getDocs(
            query(
              collection(db, 'auditLogs'),
              orderBy('createdAt', 'desc'),
              limit(25)
            )
          ),
        ]);

      const anyLive =
        !productsSnap.empty ||
        !gallerySnap.empty ||
        !servicesSnap.empty ||
        homeSnap.exists() ||
        aboutSnap.exists() ||
        contactSnap.exists();

      setHasLiveCatalog(anyLive);

      if (!productsSnap.empty) {
        setProducts(sortByOrder(productsSnap.docs.map((d) => d.data() as Product)));
      }
      if (!gallerySnap.empty) {
        setAllGalleryItems(
          sortByOrder(gallerySnap.docs.map((d) => d.data() as GalleryItem))
        );
      }
      if (!servicesSnap.empty) {
        setServices(sortByOrder(servicesSnap.docs.map((d) => d.data() as ServiceItem)));
      }
      if (homeSnap.exists()) {
        setHomeContent(homeSnap.data() as HomeContent);
      }
      if (aboutSnap.exists()) {
        setAboutContent(aboutSnap.data() as AboutContent);
      }
      if (contactSnap.exists()) {
        setContactContent(contactSnap.data() as ContactContent);
      }
      setAuditLogs(
        logsSnap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt;
          return {
            id: d.id,
            action: data.action,
            entityType: data.entityType,
            entityId: data.entityId,
            summary: data.summary,
            actorUid: data.actorUid,
            actorEmail: data.actorEmail,
            createdAtMs: ts instanceof Timestamp ? ts.toMillis() : Date.now(),
          } as AuditLogEntry;
        })
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin-sync');
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void refreshAdminData();
    } else {
      setAuditLogs([]);
    }
  }, [isAuthorizedAdmin, refreshAdminData]);

  const initializeLiveCatalog = useCallback(async () => {
    assertAdminSession();
    try {
      const batch = writeBatch(db);
      DEFAULT_PRODUCTS_WITH_META.forEach((p, idx) => {
        batch.set(doc(db, 'products', p.id), {
          id: p.id,
          name: p.name,
          category: p.category,
          categoryLabel: p.categoryLabel,
          price: p.price,
          size: p.size,
          shortDescription: p.shortDescription,
          description: p.description,
          medium: p.medium,
          paper: p.paper,
          editionNote: p.editionNote,
          image: p.image,
          alt: p.alt,
          available: true,
          featured: p.id === 'autumn-card',
          sortOrder: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      DEFAULT_GALLERY_WITH_META.forEach((g, idx) => {
        batch.set(doc(db, 'gallery', g.id), {
          id: g.id,
          productId: g.productId,
          title: g.title,
          caption: g.caption,
          image: g.image,
          alt: g.alt,
          tintColor: g.tintColor,
          accentGlow: g.accentGlow,
          visible: true,
          featured: idx < 5,
          sortOrder: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      SERVICES.forEach((s, idx) => {
        batch.set(doc(db, 'services', s.id), {
          id: s.id,
          icon: s.icon,
          title: s.title,
          description: s.description,
          image: s.image ?? '',
          sortOrder: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      batch.set(doc(db, 'siteContent', 'home'), {
        ...DEFAULT_HOME_CONTENT,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'siteContent', 'about'), {
        ...DEFAULT_ABOUT_CONTENT,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'siteContent', 'contact'), {
        ...DEFAULT_CONTACT_CONTENT,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      await writeAuditLog(
        'seed',
        'catalog',
        'initial-catalog',
        'Initialized live Firestore storefront from existing catalog'
      );
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products/gallery/services/siteContent');
    }
  }, [refreshAdminData]);

  const saveProduct = useCallback(
    async (input: Omit<Product, 'categoryLabel'>, isNew: boolean) => {
      assertAdminSession();
      const id = input.id.trim();
      if (!isValidId(id)) {
        throw new Error('Product ID may only contain letters, numbers, hyphens, and underscores.');
      }
      if (!input.name.trim()) {
        throw new Error('Product name is required.');
      }
      if (!isSafeImageUrl(input.image)) {
        throw new Error('Product image must be a local /path or https:// URL.');
      }
      const price = Number(input.price);
      if (!Number.isFinite(price) || price < 0 || price > 1000000) {
        throw new Error('Price must be between 0 and 1,000,000.');
      }

      const payload = {
        name: clampText(input.name, 120),
        category: input.category,
        categoryLabel: getCategoryLabel(input.category),
        price,
        size: clampText(input.size || 'Custom size', 60),
        shortDescription: clampText(input.shortDescription, 240),
        description: clampText(input.description, 2000),
        medium: clampText(input.medium, 160),
        paper: clampText(input.paper, 160),
        editionNote: clampText(input.editionNote, 200),
        image: input.image.trim(),
        alt: clampText(input.alt || input.name, 240),
        available: input.available !== false,
        featured: Boolean(input.featured),
        sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder ?? products.length))),
        updatedAt: serverTimestamp(),
      };

      const targetRef = doc(db, 'products', id);
      try {
        if (isNew) {
          await setDoc(targetRef, {
            id,
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          const snap = await getDoc(targetRef);
          if (!snap.exists()) {
            await setDoc(targetRef, {
              id,
              ...payload,
              createdAt: serverTimestamp(),
            });
          } else {
            await updateDoc(targetRef, payload);
          }
        }
        await writeAuditLog(
          isNew ? 'create' : 'update',
          'product',
          id,
          `${isNew ? 'Added' : 'Updated'} product: ${payload.name}`
        );
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
      }
    },
    [products.length, refreshAdminData]
  );

  const deleteProduct = useCallback(
    async (product: Product) => {
      assertAdminSession();
      try {
        await deleteDoc(doc(db, 'products', product.id));
        await deleteStudioImageIfManaged(product.image);
        await writeAuditLog(
          'delete',
          'product',
          product.id,
          `Deleted product: ${product.name}`
        );
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${product.id}`);
      }
    },
    [refreshAdminData]
  );

  const saveGalleryItem = useCallback(
    async (input: GalleryItem, isNew: boolean) => {
      assertAdminSession();
      const id = input.id.trim();
      if (!isValidId(id)) {
        throw new Error('Gallery ID may only contain letters, numbers, hyphens, and underscores.');
      }
      if (!input.title.trim()) {
        throw new Error('Gallery title is required.');
      }
      if (!isSafeImageUrl(input.image)) {
        throw new Error('Gallery image must be a local /path or https:// URL.');
      }
      const tintColor = HEX_COLOR_REGEX.test(input.tintColor) ? input.tintColor : '#EFE6DA';
      const productId = input.productId.trim();
      if (productId && !isValidId(productId)) {
        throw new Error('Linked product ID is invalid.');
      }

      const payload = {
        productId,
        title: clampText(input.title, 120),
        caption: clampText(input.caption, 240),
        image: input.image.trim(),
        alt: clampText(input.alt || input.title, 240),
        tintColor,
        accentGlow: clampText(input.accentGlow || 'rgba(194, 125, 56, 0.25)', 80),
        visible: input.visible !== false,
        featured: Boolean(input.featured),
        sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder ?? allGalleryItems.length))),
        updatedAt: serverTimestamp(),
      };

      const targetRef = doc(db, 'gallery', id);
      try {
        if (isNew) {
          await setDoc(targetRef, {
            id,
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          const snap = await getDoc(targetRef);
          if (!snap.exists()) {
            await setDoc(targetRef, {
              id,
              ...payload,
              createdAt: serverTimestamp(),
            });
          } else {
            await updateDoc(targetRef, payload);
          }
        }
        await writeAuditLog(
          isNew ? 'create' : 'update',
          'gallery',
          id,
          `${isNew ? 'Added' : 'Updated'} gallery image: ${payload.title}`
        );
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `gallery/${id}`);
      }
    },
    [allGalleryItems.length, refreshAdminData]
  );

  const deleteGalleryItem = useCallback(
    async (item: GalleryItem) => {
      assertAdminSession();
      try {
        await deleteDoc(doc(db, 'gallery', item.id));
        await deleteStudioImageIfManaged(item.image);
        await writeAuditLog(
          'delete',
          'gallery',
          item.id,
          `Deleted gallery image: ${item.title}`
        );
        setAllGalleryItems((prev) => prev.filter((g) => g.id !== item.id));
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `gallery/${item.id}`);
      }
    },
    [refreshAdminData]
  );

  const swapGalleryOrder = useCallback(
    async (idA: string, idB: string) => {
      assertAdminSession();
      const ordered = sortByOrder(allGalleryItems);
      const idxA = ordered.findIndex((g) => g.id === idA);
      const idxB = ordered.findIndex((g) => g.id === idB);
      if (idxA === -1 || idxB === -1) return;

      const itemA = ordered[idxA];
      const itemB = ordered[idxB];
      const orderA = idxA;
      const orderB = idxB;

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'gallery', itemA.id), {
          sortOrder: orderB,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'gallery', itemB.id), {
          sortOrder: orderA,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        await writeAuditLog(
          'update',
          'gallery',
          itemA.id,
          `Reordered gallery item: ${itemA.title}`
        );
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `gallery/${idA}`);
      }
    },
    [allGalleryItems, refreshAdminData]
  );

  const saveServiceItem = useCallback(
    async (input: ServiceItem, isNew: boolean) => {
      assertAdminSession();
      const id = input.id.trim();
      if (!isValidId(id)) {
        throw new Error('Service ID may only contain letters, numbers, hyphens, and underscores.');
      }
      if (!input.title.trim()) {
        throw new Error('Service title is required.');
      }
      const imageVal = (input.image ?? '').trim();
      if (!isOptionalSafeImageUrl(imageVal)) {
        throw new Error('Service image must be empty, a local /path, or an https:// URL.');
      }

      const payload = {
        icon: input.icon as ServiceIcon,
        title: clampText(input.title, 80),
        description: clampText(input.description, 600),
        image: imageVal,
        sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder ?? services.length))),
        updatedAt: serverTimestamp(),
      };

      const targetRef = doc(db, 'services', id);
      try {
        if (isNew) {
          await setDoc(targetRef, {
            id,
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          const snap = await getDoc(targetRef);
          if (!snap.exists()) {
            await setDoc(targetRef, {
              id,
              ...payload,
              createdAt: serverTimestamp(),
            });
          } else {
            await updateDoc(targetRef, payload);
          }
        }
        await writeAuditLog(
          isNew ? 'create' : 'update',
          'service',
          id,
          `${isNew ? 'Added' : 'Updated'} service: ${payload.title}`
        );
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `services/${id}`);
      }
    },
    [refreshAdminData, services.length]
  );

  const deleteServiceItem = useCallback(
    async (service: ServiceItem) => {
      assertAdminSession();
      try {
        await deleteDoc(doc(db, 'services', service.id));
        if (service.image) {
          await deleteStudioImageIfManaged(service.image);
        }
        await writeAuditLog(
          'delete',
          'service',
          service.id,
          `Deleted service: ${service.title}`
        );
        setServices((prev) => prev.filter((s) => s.id !== service.id));
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `services/${service.id}`);
      }
    },
    [refreshAdminData]
  );

  const saveHomeContent = useCallback(
    async (content: HomeContent) => {
      assertAdminSession();
      if (!isSafeImageUrl(content.bannerUrl)) {
        throw new Error('Banner image must be a local /path or https:// URL.');
      }
      if (!content.heroHeading.trim()) {
        throw new Error('Homepage heading is required.');
      }
      const featuredId = content.featuredProductId.trim();
      if (featuredId && !isValidId(featuredId)) {
        throw new Error('Featured product ID is invalid.');
      }

      const payload = {
        bannerUrl: content.bannerUrl.trim(),
        bannerAlt: clampText(content.bannerAlt, 240),
        locationShort: clampText(content.locationShort, 120),
        heroHeading: clampText(content.heroHeading, 160),
        heroDescription: clampText(content.heroDescription, 800),
        featuredProductId: featuredId,
        productsKicker: clampText(content.productsKicker, 80),
        productsHeading: clampText(content.productsHeading, 120),
        galleryKicker: clampText(content.galleryKicker, 80),
        galleryHeading: clampText(content.galleryHeading, 120),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'siteContent', 'home'), payload);
        await writeAuditLog('update', 'home', 'home', 'Updated homepage content & banner');
        setHomeContent(content);
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/home');
      }
    },
    [refreshAdminData]
  );

  const saveAboutContent = useCallback(
    async (content: AboutContent) => {
      assertAdminSession();
      if (!content.heading.trim()) {
        throw new Error('About Us heading is required.');
      }
      if (!isOptionalSafeImageUrl(content.image)) {
        throw new Error('Studio image must be empty, a local /path, or an https:// URL.');
      }

      const payload = {
        kicker: clampText(content.kicker, 80),
        heading: clampText(content.heading, 160),
        description: clampText(content.description, 1500),
        image: content.image.trim(),
        imageAlt: clampText(content.imageAlt, 240),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'siteContent', 'about'), payload);
        await writeAuditLog('update', 'about', 'about', 'Updated About Us section');
        setAboutContent(content);
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/about');
      }
    },
    [refreshAdminData]
  );

  const saveContactContent = useCallback(
    async (content: ContactContent) => {
      assertAdminSession();
      if (!content.name.trim()) {
        throw new Error('Business name is required.');
      }
      const digits = content.phoneRaw.replace(/\D/g, '');
      if (!PHONE_RAW_REGEX.test(digits)) {
        throw new Error('WhatsApp number must contain 7–18 digits including country code.');
      }
      if (!isSafeHttpsUrl(content.instagramUrl, 300)) {
        throw new Error('Instagram URL must start with https://');
      }

      const payload = {
        name: clampText(content.name, 80),
        tagline: clampText(content.tagline, 160),
        locationShort: clampText(content.locationShort, 120),
        address: clampText(content.address, 200),
        serviceArea: clampText(content.serviceArea, 60),
        phoneDisplay: clampText(content.phoneDisplay, 40),
        phoneRaw: digits,
        phoneShort: clampText(content.phoneShort, 20),
        hours: clampText(content.hours, 80),
        email: clampText(content.email, 160),
        instagramHandle: clampText(content.instagramHandle, 80),
        instagramUrl: content.instagramUrl.trim(),
        contactKicker: clampText(content.contactKicker, 80),
        contactHeading: clampText(content.contactHeading, 160),
        contactDescription: clampText(content.contactDescription, 800),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'siteContent', 'contact'), payload);
        await writeAuditLog('update', 'contact', 'contact', 'Updated contact & business details');
        setContactContent({ ...content, phoneRaw: digits });
        await refreshAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/contact');
      }
    },
    [refreshAdminData]
  );

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products]
  );

  const visibleGalleryItems = useMemo(
    () => sortByOrder(allGalleryItems).filter((item) => item.visible !== false),
    [allGalleryItems]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      products,
      productMap,
      galleryItems: visibleGalleryItems.length > 0 ? visibleGalleryItems : [],
      allGalleryItems: sortByOrder(allGalleryItems),
      services: sortByOrder(services),
      homeContent,
      aboutContent,
      contactContent,
      auditLogs,
      loading,
      hasLiveCatalog,
      refreshPublicData,
      refreshAdminData,
      initializeLiveCatalog,
      saveProduct,
      deleteProduct,
      saveGalleryItem,
      deleteGalleryItem,
      swapGalleryOrder,
      saveServiceItem,
      deleteServiceItem,
      saveHomeContent,
      saveAboutContent,
      saveContactContent,
    }),
    [
      products,
      productMap,
      visibleGalleryItems,
      allGalleryItems,
      services,
      homeContent,
      aboutContent,
      contactContent,
      auditLogs,
      loading,
      hasLiveCatalog,
      refreshPublicData,
      refreshAdminData,
      initializeLiveCatalog,
      saveProduct,
      deleteProduct,
      saveGalleryItem,
      deleteGalleryItem,
      swapGalleryOrder,
      saveServiceItem,
      deleteServiceItem,
      saveHomeContent,
      saveAboutContent,
      saveContactContent,
    ]
  );

  return (
    <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
