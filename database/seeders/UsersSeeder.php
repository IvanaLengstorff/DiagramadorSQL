<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\File;

class UsersSeeder extends Seeder
{
    public function run(): void
    {

        // Crear usuarios
        $mabo = User::create([
            'name'      => 'MABO',
            'email'     => 'ballivian02@gmail.com',
            'password'  => Hash::make('123456789'),

        ]);

        $source = public_path('images/MABODIYHI.jpg');
        if (File::exists($source)) {
            $filename = 'PerfilMabo_' . uniqid() . '.' . pathinfo($source, PATHINFO_EXTENSION);
            $destination = public_path('images/users/' . $filename);

            File::ensureDirectoryExists(public_path('images/users'));
            File::copy($source, $destination);

            $mabo->profile_photo_path = 'images/users/' . $filename;
            $mabo->save();
        }
        $mabo->assignRole('Master');

        $diyhi = User::create([
            'name'      => 'Diyhi',
            'email'     => 'ballivian03@gmail.com',
            'password'  => Hash::make('123456789'),

        ]);

        $source = public_path('images/Diyhi.jpg');
        if (File::exists($source)) {
            $filename = 'PerfilDiyhi_' . uniqid() . '.' . pathinfo($source, PATHINFO_EXTENSION);
            $destination = public_path('images/users/' . $filename);

            File::ensureDirectoryExists(public_path('images/users'));
            File::copy($source, $destination);

            $diyhi->profile_photo_path = 'images/users/' . $filename;
            $diyhi->save();
        }
        $diyhi->assignRole('Postulante');


        $ivana = User::create([
            'name'      => 'Ivana Lengstorff',
            'email'     => 'ivanalengstorff27@gmail.com',
            'password'  => Hash::make('123456789'),
        ]);

        $ivana->assignRole('Master');

        $martinez = User::create([
            'name'      => 'Ing. Martinez',
            'email'     => 'ing.martinez@gmail.com',
            'password'  => Hash::make('123456789'),
        ]);

        $martinez->assignRole('Master');

    }
}
