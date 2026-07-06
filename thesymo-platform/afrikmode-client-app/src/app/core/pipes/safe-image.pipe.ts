import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

@Pipe({
  name: 'safeImage',
  standalone: true
})
export class SafeImagePipe implements PipeTransform {
  private defaultImages = {
    product: '/assets/images/products/placeholder.jpg',
    avatar: '/assets/images/avatar-placeholder.png',
    store: '/assets/images/store-placeholder.jpg',
    category: '/assets/images/products/placeholder.jpg'
  };

  transform(
    value: string | null | undefined,
    type: 'product' | 'avatar' | 'store' | 'category' = 'product',
    fallback?: string
  ): string {
    // Si une valeur est fournie
    if (value && value.trim() !== '') {
      // Si c'est déjà une URL complète
      if (value.startsWith('http://') || value.startsWith('https://')) {
        return value;
      }

      // Si c'est une data URL (base64), la retourner telle quelle
      if (value.startsWith('data:')) {
        return value;
      }

      // Si c'est un chemin assets local
      if (value.startsWith('assets/') || value.startsWith('/assets/')) {
        return value.startsWith('/') ? value : '/' + value;
      }

      // Si c'est un chemin /uploads, construire l'URL complète avec le backend
      if (value.startsWith('/uploads')) {
        // Extraire la partie après /uploads pour utiliser uploadsUrl
        const uploadsPath = value.substring(8); // Enlever "/uploads"
        return `${environment.uploadsUrl}${uploadsPath}`;
      }

      // Si c'est un chemin uploads sans le slash initial
      if (value.startsWith('uploads/')) {
        const uploadsPath = value.substring(7); // Enlever "uploads"
        return `${environment.uploadsUrl}${uploadsPath}`;
      }

      // Si c'est un chemin relatif commençant par /
      if (value.startsWith('/')) {
        // Construire l'URL avec la base du backend
        const baseUrl = environment.uploadsUrl?.replace('/uploads', '') || '';
        return `${baseUrl}${value}`;
      }

      // Si c'est juste un nom de fichier, construire l'URL avec le backend
      if (!value.includes('/')) {
        return `${environment.uploadsUrl}/${value}`;
      }

      // Sinon, ajouter le préfixe du serveur backend si configuré
      if (environment.uploadsUrl) {
        return `${environment.uploadsUrl}/${value}`;
      }

      return value;
    }

    // Utiliser le fallback fourni ou l'image par défaut du type
    return fallback || this.defaultImages[type];
  }
}
