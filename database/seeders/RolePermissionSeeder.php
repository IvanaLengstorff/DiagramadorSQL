<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Limpiar la caché
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // 2. Crear Roles
        $Master                        = Role::create(['name' => 'Master']);
        $Postulante                    = Role::create(['name' => 'Postulante']);

        // 3. Crear Permisos base por rol
        Permission::create(['name' => 'master'])
            ->syncRoles([$Master]);

        Permission::create(['name' => 'postulante'])
            ->syncRoles([$Postulante, $Master]);

        // 4. Permisos de gestión de roles (roles CRUD)
        Permission::create(['name' => 'roles.index'])
            ->syncRoles([$Master]);

        Permission::create(['name' => 'roles.create'])
            ->syncRoles([$Master]);

        Permission::create(['name' => 'roles.edit'])
            ->syncRoles([$Master]);

        Permission::create(['name' => 'roles.delete'])
            ->syncRoles([$Master]);

    
    }
}
