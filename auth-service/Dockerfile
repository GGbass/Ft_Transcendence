FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
    mariadb-connector-c-dev \
    bash \
    curl \
    libpng-dev \
    oniguruma-dev \
    libxml2-dev \
    && docker-php-ext-install pdo pdo_mysql mbstring gd

WORKDIR /var/www/html

COPY . .

RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer \
    && composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

EXPOSE 8000

CMD ["sh", "-c", "php artisan storage:link --force && php artisan migrate --force && exec php artisan serve --host=0.0.0.0 --port=8000"]
