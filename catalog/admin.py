from django.contrib import admin

from .models import Product, ProductSpec


class ProductSpecInline(admin.TabularInline):
    model = ProductSpec
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'created_by', 'updated_at')
    search_fields = ('code', 'name', 'description')
    inlines = [ProductSpecInline]
    readonly_fields = ('created_at', 'updated_at')
