FROM php:8.4.10-apache

# Instalar dependencias del sistema y extensiones PHP necesarias para Laravel
RUN apt-get update && apt-get install -y \
    git curl zip unzip libpng-dev libonig-dev libxml2-dev libzip-dev \
    libicu-dev libxslt-dev \
    && docker-php-ext-install \
        bcmath \
        pdo_mysql \
        mbstring \
        intl \
        gd \
        zip \
        xsl

# Instalar Composer desde la imagen oficial
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Habilitar mod_rewrite de Apache
RUN a2enmod rewrite

# Crear carpeta para archivo de lock
RUN mkdir -p /var/www/html/.docker

# Establecer directorio de trabajo
WORKDIR /var/www/html

# Copiar proyecto Laravel (incluye /public/build ya compilado desde tu host)
COPY . .

# Instalar dependencias PHP de Laravel
RUN composer install --no-interaction --optimize-autoloader --no-dev

# Permisos para Apache
RUN chown -R www-data:www-data /var/www/html && chmod -R 755 /var/www/html

# Configuración del DocumentRoot
ENV APACHE_DOCUMENT_ROOT /var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/000-default.conf

# Exponer el puerto correcto de Apache
EXPOSE 80

# Comando principal
CMD bash -c " \
  if [ ! -f /var/www/html/.docker/setup.lock ]; then \
    echo '🔧 Primera instalación: instalando dependencias y seeders...'; \
    php artisan key:generate && \
    php artisan migrate --seed && \
    touch /var/www/html/.docker/setup.lock; \
  else \
    echo '🚀 Contenedor ya inicializado. Ejecutando migraciones...'; \
    php artisan migrate; \
  fi && \
  apache2-foreground"
